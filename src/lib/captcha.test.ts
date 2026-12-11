import { describe, expect, it } from "vitest";
import {
  MIN_FILL_MS,
  ringChallenge,
  sumChallenge,
  verifyCaptcha,
} from "./captcha";

const START = 1_800_000_000_000;
const LATER = START + MIN_FILL_MS + 1;

/** Read the picture the way a person would: which number has the ring? */
function readRing(svg: string) {
  const cells = [...svg.matchAll(/<g [^>]*><text[^>]*>(\d+)<\/text>(.*?)<\/g>/g)];
  const days = cells.map((c) => Number(c[1]));
  const ringed = cells.filter((c) => c[2].includes("--accent-strong"));
  return { days, ringed: ringed.map((c) => Number(c[1])) };
}

const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];

describe("the ring challenge", () => {
  it("shows five different days with exactly one ringed", () => {
    for (let i = 0; i < 50; i++) {
      const { svg } = ringChallenge(START);
      const { days, ringed } = readRing(svg!);
      expect(days).toHaveLength(5);
      expect(new Set(days).size).toBe(5);
      for (const day of days) {
        expect(day).toBeGreaterThanOrEqual(1);
        expect(day).toBeLessThanOrEqual(31);
      }
      expect(ringed).toHaveLength(1);
    }
  });

  it("accepts the ringed day and nothing else", () => {
    const challenge = ringChallenge(START);
    const { days, ringed } = readRing(challenge.svg!);
    expect(verifyCaptcha(challenge.token, String(ringed[0]), LATER)).toBe("ok");
    expect(verifyCaptcha(challenge.token, ` ${ringed[0]} `, LATER)).toBe("ok");
    for (const day of days.filter((d) => d !== ringed[0])) {
      expect(verifyCaptcha(challenge.token, String(day), LATER)).toBe("wrong");
    }
    expect(verifyCaptcha(challenge.token, "", LATER)).toBe("wrong");
  });

  it("does not put the answer in the token", () => {
    for (let i = 0; i < 20; i++) {
      const challenge = ringChallenge(START);
      const { ringed } = readRing(challenge.svg!);
      const [issued, expires, nonce] = challenge.token.split(".");
      expect(issued).toBe(String(START));
      expect(Number(expires)).toBeGreaterThan(START);
      expect(nonce).not.toBe(String(ringed[0]));
    }
  });
});

describe("the question in words", () => {
  it("is a sum whose answer verifies", () => {
    for (let i = 0; i < 30; i++) {
      const challenge = sumChallenge(START);
      expect(challenge.svg).toBeUndefined();
      const match = /What is (\w+) plus (\w+)\?/.exec(challenge.prompt)!;
      const answer = WORDS.indexOf(match[1]) + WORDS.indexOf(match[2]);
      expect(verifyCaptcha(challenge.token, String(answer), LATER)).toBe("ok");
      expect(verifyCaptcha(challenge.token, String(answer + 1), LATER)).toBe("wrong");
    }
  });
});

describe("checking a token", () => {
  const challenge = ringChallenge(START);
  const answer = String(readRing(challenge.svg!).ringed[0]);

  it("rejects an answer that arrives faster than a person could give it", () => {
    expect(verifyCaptcha(challenge.token, answer, START + 200)).toBe("too_fast");
    expect(verifyCaptcha(challenge.token, answer, START + MIN_FILL_MS)).toBe("ok");
  });

  it("expires", () => {
    expect(verifyCaptcha(challenge.token, answer, START + 4 * 60 * 1000)).toBe("ok");
    expect(verifyCaptcha(challenge.token, answer, START + 6 * 60 * 1000)).toBe("expired");
  });

  it("can't have its times edited", () => {
    const [issued, expires, nonce, mac] = challenge.token.split(".");
    // push the expiry out by an hour
    const stretched = [issued, Number(expires) + 3_600_000, nonce, mac].join(".");
    expect(verifyCaptcha(stretched, answer, START + 6 * 60 * 1000)).toBe("wrong");
    // pretend it was issued earlier, to dodge the too-fast check
    const backdated = [Number(issued) - 60_000, expires, nonce, mac].join(".");
    expect(verifyCaptcha(backdated, answer, START + 200)).toBe("wrong");
  });

  it("rejects anything that isn't a token", () => {
    const junk = [undefined, null, 42, "", "a.b.c", "x.y.z.w", "1.2.3", {}];
    for (const token of junk) {
      expect(verifyCaptcha(token, answer, LATER)).toBe("invalid");
    }
    expect(verifyCaptcha(challenge.token, undefined, LATER)).toBe("invalid");
    expect(verifyCaptcha(challenge.token, 7, LATER)).toBe("invalid");
  });

  it("one challenge's answer doesn't open another", () => {
    const other = ringChallenge(START);
    const otherAnswer = String(readRing(other.svg!).ringed[0]);
    if (otherAnswer !== answer) {
      expect(verifyCaptcha(other.token, answer, LATER)).toBe("wrong");
    }
    // Same answer, different token: the signature still differs.
    expect(other.token).not.toBe(challenge.token);
  });
});
