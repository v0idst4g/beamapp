import { createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";

/**
 * Server only. A small, home-made captcha for the forms that send email
 * (sign-up and password reset).
 *
 * How it works: the server makes a challenge and a signed token. The token
 * carries when it was issued and when it expires, plus a signature that can
 * only be reproduced with the right answer and the server's secret. Nothing
 * is stored: to check an answer the server recomputes the signature.
 *
 * What it is and isn't. It stops the bots that find a form and fill it in,
 * which is most of them. It is not a commercial captcha: a determined
 * attacker can read the picture's markup, and a solved token can be reused
 * until it expires. For stronger protection, turn on Supabase's built-in
 * Turnstile or hCaptcha support, which is enforced inside Supabase itself.
 */

const TTL_MS = 5 * 60 * 1000;
/** A person can't read the form, fill it in and solve this any faster. */
export const MIN_FILL_MS = 2500;

function secret(): string {
  return (
    process.env.CAPTCHA_SECRET ||
    // Already server-only and always set in production; used purely as key
    // material for a signature, so it is never revealed.
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    "beam-local-development-captcha-secret"
  );
}

function sign(issuedAt: number, expires: number, nonce: string, answer: string) {
  return createHmac("sha256", secret())
    .update(`${issuedAt}.${expires}.${nonce}.${answer.trim().toLowerCase()}`)
    .digest("base64url");
}

function makeToken(answer: string, now: number): string {
  const expires = now + TTL_MS;
  const nonce = randomBytes(9).toString("base64url");
  return `${now}.${expires}.${nonce}.${sign(now, expires, nonce, answer)}`;
}

export type CaptchaResult = "ok" | "wrong" | "expired" | "too_fast" | "invalid";

/** Check an answer against the token the challenge came with. */
export function verifyCaptcha(
  token: unknown,
  answer: unknown,
  now = Date.now()
): CaptchaResult {
  if (typeof token !== "string" || typeof answer !== "string") return "invalid";
  const parts = token.split(".");
  if (parts.length !== 4) return "invalid";

  const [issuedRaw, expiresRaw, nonce, mac] = parts;
  const issuedAt = Number(issuedRaw);
  const expires = Number(expiresRaw);
  if (!Number.isSafeInteger(issuedAt) || !Number.isSafeInteger(expires)) {
    return "invalid";
  }
  // The times are covered by the signature, so they can't be edited.
  if (now > expires) return "expired";
  if (now - issuedAt < MIN_FILL_MS) return "too_fast";
  if (!answer.trim() || answer.length > 20) return "wrong";

  const expected = Buffer.from(sign(issuedAt, expires, nonce, answer));
  const given = Buffer.from(mac);
  if (expected.length !== given.length) return "wrong";
  return timingSafeEqual(expected, given) ? "ok" : "wrong";
}

/* ---- the challenges ---- */

export type CaptchaChallenge = {
  token: string;
  /** What to do, in words. */
  prompt: string;
  /** The picture for the "ring" challenge; absent for the text one. */
  svg?: string;
};

const jitter = (spread: number) => (randomInt(0, 2001) / 1000 - 1) * spread;

/**
 * "Type the number with a ring around it": five calendar days, one ringed by
 * hand. Two of the others get a different pen mark (an underline, a strike)
 * so that "the one with a mark" is not the answer.
 */
export function ringChallenge(now = Date.now()): CaptchaChallenge {
  const days: number[] = [];
  while (days.length < 5) {
    const day = randomInt(1, 32);
    if (!days.includes(day)) days.push(day);
  }
  const order = [0, 1, 2, 3, 4].sort(() => randomInt(0, 2) - 0.5);
  const [ringed, underlined, struck] = order;

  const slot = 56;
  const cells = days
    .map((day, i) => {
      const cx = 30 + i * slot + jitter(3);
      const cy = 40 + jitter(2);
      const tilt = jitter(7).toFixed(1);
      let mark = "";
      if (i === ringed) {
        // a loop, not quite closed, a little different every time
        const rx = 21 + jitter(2);
        const ry = 17 + jitter(2);
        mark = `<path d="M${(cx + 6).toFixed(1)} ${(cy - ry - 8).toFixed(1)} C${(cx - rx - 6).toFixed(1)} ${(cy - ry - 12).toFixed(1)} ${(cx - rx - 8).toFixed(1)} ${(cy + ry - 4).toFixed(1)} ${cx.toFixed(1)} ${(cy + ry - 6).toFixed(1)} C${(cx + rx + 8).toFixed(1)} ${(cy + ry - 8).toFixed(1)} ${(cx + rx + 6).toFixed(1)} ${(cy - ry - 10).toFixed(1)} ${(cx - 8).toFixed(1)} ${(cy - ry - 6).toFixed(1)}" fill="none" stroke="var(--accent-strong)" stroke-width="2.4" stroke-linecap="round"/>`;
      } else if (i === underlined) {
        mark = `<path d="M${(cx - 15).toFixed(1)} ${(cy + 8).toFixed(1)} C${(cx - 5).toFixed(1)} ${(cy + 5).toFixed(1)} ${(cx + 6).toFixed(1)} ${(cy + 11).toFixed(1)} ${(cx + 16).toFixed(1)} ${(cy + 7).toFixed(1)}" fill="none" stroke="var(--pen)" stroke-width="2" stroke-linecap="round"/>`;
      } else if (i === struck) {
        mark = `<path d="M${(cx - 16).toFixed(1)} ${(cy - 6).toFixed(1)} L${(cx + 16).toFixed(1)} ${(cy - 10).toFixed(1)}" fill="none" stroke="var(--pen)" stroke-width="2" stroke-linecap="round"/>`;
      }
      return `<g transform="rotate(${tilt} ${cx.toFixed(1)} ${cy.toFixed(1)})"><text x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" text-anchor="middle" font-size="26" fill="currentColor" style="font-family:var(--font-newsreader),Georgia,serif">${day}</text>${mark}</g>`;
    })
    .join("");

  return {
    token: makeToken(String(days[ringed]), now),
    prompt: "Type the number with a ring around it",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 284 64" width="284" height="64" role="img" aria-label="Five numbers, one of them ringed">${cells}</svg>`,
  };
}

const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];

/** A question in words, for anyone who can't use the picture. */
export function sumChallenge(now = Date.now()): CaptchaChallenge {
  const a = randomInt(1, 10);
  const b = randomInt(1, 10);
  return {
    token: makeToken(String(a + b), now),
    prompt: `What is ${WORDS[a]} plus ${WORDS[b]}? Answer with a number`,
  };
}
