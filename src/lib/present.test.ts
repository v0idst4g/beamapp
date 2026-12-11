import { describe, expect, it } from "vitest";
import {
  describePlan,
  describeStatus,
  formatDate,
  presentDevices,
} from "./present";

describe("how the account page words things", () => {
  it("formats dates one way", () => {
    expect(formatDate("2026-05-29T10:00:00.000Z")).toBe("29 May 2026");
    expect(formatDate(null)).toBe("");
    expect(formatDate("not a date")).toBe("");
  });

  it("describes the plan from the id saved at checkout", () => {
    expect(describePlan("gbp-12-2", "active")).toEqual({
      planLabel: "12 months, 2 devices",
      priceLabel: "£89.99 every 12 months",
    });
    expect(describePlan("cad-1-1", "trialing")).toEqual({
      planLabel: "1 month, 1 device",
      priceLabel: "$19 every month",
    });
  });

  it("shows no plan when there isn't a live one", () => {
    expect(describePlan("gbp-12-2", "canceled").planLabel).toBeNull();
    expect(describePlan(null, null).planLabel).toBeNull();
  });

  it("still names the product when the plan id is missing or unknown", () => {
    expect(describePlan(null, "active")).toEqual({
      planLabel: "Beam",
      priceLabel: null,
    });
  });

  it("puts the subscription state in a few plain words", () => {
    expect(describeStatus("active", "2026-05-29T00:00:00.000Z")).toBe(
      "Paid until 29 May 2026"
    );
    expect(describeStatus("active", null)).toBe("Active");
    expect(describeStatus("past_due", null)).toBe("Payment failed");
    expect(describeStatus("canceled", null)).toBe("Ended");
    expect(describeStatus(null, null)).toBe("");
  });

  it("marks which device is the one being used", () => {
    const devices = [
      {
        id: "a",
        label: "Chrome on Windows",
        created_at: "2026-05-01T00:00:00.000Z",
        last_seen_at: "2026-05-29T00:00:00.000Z",
      },
      {
        id: "b",
        label: "Safari on iPhone",
        created_at: "2026-05-02T00:00:00.000Z",
        last_seen_at: "2026-05-20T00:00:00.000Z",
      },
    ];
    expect(presentDevices(devices, "b")).toEqual([
      {
        id: "a",
        label: "Chrome on Windows",
        added: "1 May 2026",
        lastUsed: "29 May 2026",
        current: false,
      },
      {
        id: "b",
        label: "Safari on iPhone",
        added: "2 May 2026",
        lastUsed: "20 May 2026",
        current: true,
      },
    ]);
  });
});
