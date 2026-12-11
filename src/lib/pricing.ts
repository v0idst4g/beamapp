/**
 * Beam's price sheet: the single source of truth for what the site shows and
 * what checkout charges. Prices depend on three things: where you are
 * (currency), how long you pay for, and how many devices.
 *
 * Amounts are in minor units (pence, cents). A combination that is missing
 * from the table is not sold. To change a price, change it here.
 */

export const REGION_IDS = ["GBP", "CAD"] as const;
export type RegionId = (typeof REGION_IDS)[number];

export const TERMS = [1, 3, 6, 12] as const;
/** Length of one billing term, in months. */
export type Term = (typeof TERMS)[number];

export const DEVICE_COUNTS = [1, 2, 3, 4] as const;
export type Devices = (typeof DEVICE_COUNTS)[number];

export const REGIONS: Record<
  RegionId,
  { id: RegionId; name: string; currency: "gbp" | "cad"; symbol: string }
> = {
  GBP: { id: "GBP", name: "United Kingdom", currency: "gbp", symbol: "£" },
  CAD: { id: "CAD", name: "Canada", currency: "cad", symbol: "$" },
};

export const DEFAULT_REGION: RegionId = "GBP";

/* prettier-ignore */
const TABLE: Record<RegionId, Record<Term, Partial<Record<Devices, number>>>> = {
  // Canada (CAD)
  // Starred in the source price sheet: 1 month × 4, 3 months × 3, 3 months × 4.
  // 3 months × 1 is $35 (the sheet notes an older $29 price still in use elsewhere).
  CAD: {
    1:  { 1: 1900, 2: 2900,  3: 3900,  4: 4900 },
    3:  { 1: 3500, 2: 5900,  3: 7900,  4: 9900 },
    6:  { 1: 4900, 2: 8900,  3: 11900, 4: 14900 },
    12: { 1: 7900, 2: 12900, 3: 17900, 4: 21900 },
  },
  // UK (GBP)
  // From the source price sheet: every 1- and 2-device price, and 12 months
  // × 4 (starred there: 1 month × 2, 12 months × 4).
  // Added so the UK offers the same plans as Canada: the other 3- and
  // 4-device prices. They follow the sheet's own steps: 12 months rises £40
  // per device (which is what makes 4 devices £169.99), 1 month rises £9,
  // and 3 and 6 months rise a little less per device after the second, the
  // way the Canadian prices do.
  GBP: {
    1:  { 1: 1499, 2: 2399, 3: 3299,  4: 4199 },
    3:  { 1: 2599, 2: 3799, 3: 4799,  4: 5799 },
    6:  { 1: 3499, 2: 5799, 3: 7999,  4: 9999 },
    12: { 1: 4999, 2: 8999, 3: 12999, 4: 16999 },
  },
};

/** Price in minor units, or null when that combination isn't sold. */
export function priceFor(
  region: RegionId,
  term: Term,
  devices: Devices
): number | null {
  return TABLE[region][term][devices] ?? null;
}

/** Device counts that are sold at all in a region, in order. */
export function devicesFor(region: RegionId): Devices[] {
  return DEVICE_COUNTS.filter((d) =>
    TERMS.some((t) => priceFor(region, t, d) !== null)
  );
}

/** "£14.99" or "$19": whole amounts drop the decimals, as on the price sheet. */
export function formatPrice(minor: number, region: RegionId): string {
  const { symbol } = REGIONS[region];
  return minor % 100 === 0
    ? `${symbol}${minor / 100}`
    : `${symbol}${(minor / 100).toFixed(2)}`;
}

export function termLabel(term: Term): string {
  return term === 1 ? "1 month" : `${term} months`;
}

/** "every month", "every 3 months": how often the plan renews. */
export function cadenceLabel(term: Term): string {
  return term === 1 ? "every month" : `every ${term} months`;
}

export function deviceLabel(devices: Devices): string {
  return devices === 1 ? "1 device" : `${devices} devices`;
}

/**
 * How much less a longer term costs per month than the 1-month price for the
 * same number of devices, as a whole percentage. Null when there is nothing
 * to compare against.
 */
export function savingVsMonthly(
  region: RegionId,
  term: Term,
  devices: Devices
): number | null {
  if (term === 1) return null;
  const price = priceFor(region, term, devices);
  const monthly = priceFor(region, 1, devices);
  if (price === null || monthly === null) return null;
  const saving = Math.round((1 - price / term / monthly) * 100);
  return saving > 0 ? saving : null;
}

/* ---- plan ids, shared by the pricing page and the checkout route ---- */

export type Plan = {
  id: string;
  region: RegionId;
  term: Term;
  devices: Devices;
  /** Minor units of the region's currency. */
  amount: number;
};

/** "gbp-12-1": region, months, devices. */
export function planId(region: RegionId, term: Term, devices: Devices): string {
  return `${region.toLowerCase()}-${term}-${devices}`;
}

// Links from before the price sheet had lengths and device counts.
const LEGACY_PLAN_IDS: Record<string, string> = {
  monthly: "gbp-1-1",
  yearly: "gbp-12-1",
};

/** Resolve a plan id to a plan that is really sold, or null. */
export function parsePlanId(raw: string | null | undefined): Plan | null {
  if (!raw) return null;
  const id = LEGACY_PLAN_IDS[raw] ?? raw;
  const match = /^([a-z]{3})-(\d{1,2})-(\d)$/.exec(id);
  if (!match) return null;

  const region = REGION_IDS.find((r) => r.toLowerCase() === match[1]);
  const term = TERMS.find((t) => t === Number(match[2]));
  const devices = DEVICE_COUNTS.find((d) => d === Number(match[3]));
  if (!region || !term || !devices) return null;

  const amount = priceFor(region, term, devices);
  if (amount === null) return null;
  return { id, region, term, devices, amount };
}

/** The offered plan closest to a wanted one, for when the region changes. */
export function nearestPlan(
  region: RegionId,
  term: Term,
  devices: Devices
): { term: Term; devices: Devices } {
  if (priceFor(region, term, devices) !== null) return { term, devices };
  // Same length, fewer devices first; then the same devices on a longer term.
  for (const d of [...DEVICE_COUNTS].reverse()) {
    if (d < devices && priceFor(region, term, d) !== null) {
      return { term, devices: d };
    }
  }
  for (const t of TERMS) {
    if (t > term && priceFor(region, t, devices) !== null) {
      return { term: t, devices };
    }
  }
  return { term: 12, devices: 1 };
}
