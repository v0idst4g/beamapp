import {
  cadenceLabel,
  deviceLabel,
  formatPrice,
  parsePlanId,
  termLabel,
} from "@/lib/pricing";
import { hasAccess } from "@/lib/access";

/**
 * Turn stored account data into the words the screens show. Pure functions,
 * shared by the workspace, the device screen and the account page.
 */

/** "29 May 2026". Dates are shown the same way everywhere. */
export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** What the account is on, in words, from the plan id saved at checkout. */
export function describePlan(
  planId: string | null,
  status: string | null
): { planLabel: string | null; priceLabel: string | null } {
  if (!hasAccess(status) && status !== "past_due" && status !== "unpaid") {
    return { planLabel: null, priceLabel: null };
  }
  const plan = parsePlanId(planId);
  if (!plan) return { planLabel: "Beam", priceLabel: null };
  return {
    planLabel: `${termLabel(plan.term)}, ${deviceLabel(plan.devices)}`,
    priceLabel: `${formatPrice(plan.amount, plan.region)} ${cadenceLabel(plan.term)}`,
  };
}

/** One short line on where the subscription stands. */
export function describeStatus(
  status: string | null,
  periodEnd: string | null
): string {
  const until = formatDate(periodEnd);
  switch (status) {
    case "active":
      return until ? `Paid until ${until}` : "Active";
    case "trialing":
      return until ? `Trial until ${until}` : "Trial";
    case "past_due":
    case "unpaid":
      return "Payment failed";
    case "canceled":
      return "Ended";
    default:
      return "";
  }
}

type StoredDevice = {
  id: string;
  label: string;
  created_at: string;
  last_seen_at: string;
};

/** Devices as the device list shows them. */
export function presentDevices(
  devices: StoredDevice[],
  currentId: string | null
) {
  return devices.map((d) => ({
    id: d.id,
    label: d.label,
    added: formatDate(d.created_at),
    lastUsed: formatDate(d.last_seen_at),
    current: d.id === currentId,
  }));
}
