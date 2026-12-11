import { describe, expect, it } from "vitest";
import {
  DEVICE_COUNTS,
  REGION_IDS,
  TERMS,
  cadenceLabel,
  deviceLabel,
  devicesFor,
  formatPrice,
  nearestPlan,
  parsePlanId,
  planId,
  priceFor,
  savingVsMonthly,
  termLabel,
  type Devices,
  type RegionId,
  type Term,
} from "./pricing";

/**
 * The published price sheet, written out by hand. If a price changes in
 * pricing.ts without changing here, this fails: a price can't move by
 * accident. null means the combination is not sold.
 */
const SHEET: Record<RegionId, Record<Term, (number | null)[]>> = {
  //        1 device, 2 devices, 3 devices, 4 devices
  CAD: {
    1: [19, 29, 39, 49],
    3: [35, 59, 79, 99],
    6: [49, 89, 119, 149],
    12: [79, 129, 179, 219],
  },
  GBP: {
    1: [14.99, 23.99, null, null],
    3: [25.99, 37.99, null, null],
    6: [34.99, 57.99, null, null],
    12: [49.99, 89.99, null, 169.99],
  },
};

describe("the price sheet", () => {
  for (const region of REGION_IDS) {
    for (const term of TERMS) {
      for (const devices of DEVICE_COUNTS) {
        const expected = SHEET[region][term][devices - 1];
        it(`${region} ${term} month(s), ${devices} device(s)`, () => {
          const actual = priceFor(region, term, devices);
          expect(actual).toBe(
            expected === null ? null : Math.round(expected * 100)
          );
        });
      }
    }
  }

  it("the UK has no 3-device plan and sells 4 devices for 12 months only", () => {
    expect(devicesFor("GBP")).toEqual([1, 2, 4]);
    expect(devicesFor("CAD")).toEqual([1, 2, 3, 4]);
    expect(TERMS.filter((t) => priceFor("GBP", t, 4) !== null)).toEqual([12]);
  });
});

describe("formatting", () => {
  it("shows pence, and drops decimals on whole amounts", () => {
    expect(formatPrice(1499, "GBP")).toBe("£14.99");
    expect(formatPrice(16999, "GBP")).toBe("£169.99");
    expect(formatPrice(1900, "CAD")).toBe("$19");
    expect(formatPrice(21900, "CAD")).toBe("$219");
  });

  it("labels lengths, renewals and devices", () => {
    expect(termLabel(1)).toBe("1 month");
    expect(termLabel(12)).toBe("12 months");
    expect(cadenceLabel(1)).toBe("every month");
    expect(cadenceLabel(6)).toBe("every 6 months");
    expect(deviceLabel(1)).toBe("1 device");
    expect(deviceLabel(4)).toBe("4 devices");
  });
});

describe("savings against the 1-month price", () => {
  it("is worked out per month, for the same number of devices", () => {
    // £49.99 / 12 = £4.17 a month against £14.99: 72% less.
    expect(savingVsMonthly("GBP", 12, 1)).toBe(72);
    // $59 / 3 = $19.67 a month against $29: 32% less.
    expect(savingVsMonthly("CAD", 3, 2)).toBe(32);
  });

  it("is absent when there is nothing to compare with", () => {
    expect(savingVsMonthly("GBP", 1, 1)).toBeNull();
    // The UK sells no 1-month plan for 4 devices.
    expect(savingVsMonthly("GBP", 12, 4)).toBeNull();
  });
});

describe("plan ids", () => {
  it("round-trip for every plan that is sold", () => {
    for (const region of REGION_IDS) {
      for (const term of TERMS) {
        for (const devices of DEVICE_COUNTS) {
          const amount = priceFor(region, term, devices);
          const parsed = parsePlanId(planId(region, term, devices));
          if (amount === null) {
            expect(parsed).toBeNull();
          } else {
            expect(parsed).toEqual({
              id: planId(region, term, devices),
              region,
              term,
              devices,
              amount,
            });
          }
        }
      }
    }
  });

  it("reject anything that is not a real plan", () => {
    const bad = [
      null,
      undefined,
      "",
      "bogus",
      "gbp-3-4", // not sold in the UK
      "gbp-1-3", // no 3-device plan in the UK
      "cad-12-5", // no such device count
      "cad-2-1", // no such length
      "usd-12-1", // no such region
      "gbp-12-1; drop table",
      "GBP-12-1", // ids are lower case
    ];
    for (const id of bad) expect(parsePlanId(id)).toBeNull();
  });

  it("still understand the two links from before lengths and devices", () => {
    expect(parsePlanId("monthly")?.id).toBe("gbp-1-1");
    expect(parsePlanId("yearly")?.id).toBe("gbp-12-1");
  });
});

describe("switching country", () => {
  it("keeps the selection when the other country sells it", () => {
    expect(nearestPlan("CAD", 6, 2)).toEqual({ term: 6, devices: 2 });
  });

  it("always lands on a plan that is sold", () => {
    for (const term of TERMS) {
      for (const devices of DEVICE_COUNTS) {
        const next = nearestPlan("GBP", term, devices as Devices);
        expect(priceFor("GBP", next.term, next.devices)).not.toBeNull();
      }
    }
    // 3 devices for 3 months isn't sold in the UK: fall back to 2 devices.
    expect(nearestPlan("GBP", 3, 3)).toEqual({ term: 3, devices: 2 });
  });
});
