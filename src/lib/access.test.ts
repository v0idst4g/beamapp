import { describe, expect, it } from "vitest";
import {
  CHAT_LIMITS,
  chatLimitHit,
  decideDevice,
  describeDevice,
  deviceLimitFrom,
  hasAccess,
  hasSubscription,
} from "./access";

describe("who has access", () => {
  it("only a subscription in good standing opens the workspace", () => {
    expect(hasAccess("active")).toBe(true);
    expect(hasAccess("trialing")).toBe(true);
    for (const status of [
      null,
      undefined,
      "",
      "past_due",
      "unpaid",
      "canceled",
      "incomplete",
      "incomplete_expired",
      "paused",
    ]) {
      expect(hasAccess(status)).toBe(false);
    }
  });

  it("an account with a live subscription can't start a second one", () => {
    for (const status of ["active", "trialing", "past_due", "unpaid", "paused"]) {
      expect(hasSubscription(status)).toBe(true);
    }
    for (const status of [null, "canceled", "incomplete_expired"]) {
      expect(hasSubscription(status)).toBe(false);
    }
  });
});

describe("device limit from stored values", () => {
  it("accepts 1 to 4, as a number or as Stripe metadata text", () => {
    expect(deviceLimitFrom(2)).toBe(2);
    expect(deviceLimitFrom("4")).toBe(4);
  });

  it("falls back to 1 for anything else", () => {
    for (const raw of [undefined, null, "", "0", 0, 5, "99", 2.5, "abc", -1]) {
      expect(deviceLimitFrom(raw)).toBe(1);
    }
  });
});

describe("device limits", () => {
  const a = "11111111-1111-4111-8111-111111111111";
  const b = "22222222-2222-4222-8222-222222222222";
  const c = "33333333-3333-4333-8333-333333333333";

  it("lets a registered device in while the account is within its limit", () => {
    expect(decideDevice([a], a, 1)).toBe("ok");
    expect(decideDevice([a, b], b, 2)).toBe("ok");
  });

  it("registers a new browser when there is a free slot", () => {
    expect(decideDevice([], null, 1)).toBe("register");
    expect(decideDevice([a], null, 2)).toBe("register");
    // A cookie from a device that was since removed counts as new.
    expect(decideDevice([a], c, 2)).toBe("register");
  });

  it("stops a new browser when every slot is taken", () => {
    expect(decideDevice([a], null, 1)).toBe("full");
    expect(decideDevice([a, b], c, 2)).toBe("full");
  });

  it("stops every device when a downgrade leaves too many signed in", () => {
    expect(decideDevice([a, b, c], a, 2)).toBe("full");
    expect(decideDevice([a, b, c], null, 2)).toBe("full");
  });
});

describe("device labels", () => {
  it("names the browser and the system", () => {
    expect(
      describeDevice(
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
      )
    ).toBe("Chrome on Windows");
    expect(
      describeDevice(
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15"
      )
    ).toBe("Safari on Mac");
    expect(
      describeDevice(
        "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1"
      )
    ).toBe("Safari on iPhone");
    expect(
      describeDevice(
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0"
      )
    ).toBe("Edge on Windows");
    expect(
      describeDevice(
        "Mozilla/5.0 (X11; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0"
      )
    ).toBe("Firefox on Linux");
    expect(
      describeDevice(
        "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36"
      )
    ).toBe("Chrome on Android");
  });

  it("copes with a missing or unknown user agent", () => {
    expect(describeDevice(null)).toBe("Unknown device");
    expect(describeDevice("")).toBe("Unknown device");
    expect(describeDevice("curl/8.5.0")).toBe("Browser");
  });
});

describe("the assistant's rate limit", () => {
  it("allows messages under both limits", () => {
    expect(chatLimitHit(0, 0)).toBeNull();
    expect(chatLimitHit(CHAT_LIMITS.perHour - 1, CHAT_LIMITS.perDay - 1)).toBeNull();
  });

  it("stops at the hourly limit, and reports the daily one first", () => {
    expect(chatLimitHit(CHAT_LIMITS.perHour, CHAT_LIMITS.perHour)).toBe("hour");
    expect(chatLimitHit(CHAT_LIMITS.perHour, CHAT_LIMITS.perDay)).toBe("day");
    expect(chatLimitHit(0, CHAT_LIMITS.perDay)).toBe("day");
  });
});
