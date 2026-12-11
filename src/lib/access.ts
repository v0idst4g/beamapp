/**
 * Who may use the workspace. Pure rules with no I/O, so they can be tested
 * and shared by the page, the API routes and the account screen.
 */

/** Stripe subscription states that count as paid up. */
const ACTIVE_STATUSES = ["active", "trialing"];

/** States where a subscription exists, so a second checkout must not start. */
const EXISTING_STATUSES = [...ACTIVE_STATUSES, "past_due", "unpaid", "paused"];

export function hasAccess(status: string | null | undefined): boolean {
  return !!status && ACTIVE_STATUSES.includes(status);
}

export function hasSubscription(status: string | null | undefined): boolean {
  return !!status && EXISTING_STATUSES.includes(status);
}

/** A plan allows between 1 and 4 devices; anything else falls back to 1. */
export function deviceLimitFrom(raw: unknown): number {
  const n = typeof raw === "string" ? Number(raw) : raw;
  return typeof n === "number" && Number.isInteger(n) && n >= 1 && n <= 4
    ? n
    : 1;
}

export type DeviceState =
  /** This browser is registered and the account is within its limit. */
  | "ok"
  /** This browser is new and there is a free slot: register it. */
  | "register"
  /** No free slot (or more devices than the plan allows): remove one first. */
  | "full";

/**
 * Decide what this browser may do, given the devices already on the account,
 * this browser's device id (from its cookie) and the plan's limit.
 */
export function decideDevice(
  deviceIds: string[],
  currentId: string | null | undefined,
  limit: number
): DeviceState {
  const registered = !!currentId && deviceIds.includes(currentId);
  if (registered) {
    // Over the limit after a downgrade: every device waits until enough are
    // removed, rather than silently picking which ones keep working.
    return deviceIds.length <= limit ? "ok" : "full";
  }
  return deviceIds.length < limit ? "register" : "full";
}

/** "Chrome on Windows": a label a person can recognise in their device list. */
export function describeDevice(userAgent: string | null | undefined): string {
  const ua = userAgent ?? "";
  if (!ua) return "Unknown device";

  const browser = /Edg\//.test(ua)
    ? "Edge"
    : /OPR\/|Opera/.test(ua)
      ? "Opera"
      : /Firefox\/|FxiOS\//.test(ua)
        ? "Firefox"
        : /Chrome\/|CriOS\//.test(ua)
          ? "Chrome"
          : /Safari\//.test(ua)
            ? "Safari"
            : "Browser";

  const os = /iPhone|iPod/.test(ua)
    ? "iPhone"
    : /iPad/.test(ua)
      ? "iPad"
      : /Android/.test(ua)
        ? "Android"
        : /Windows/.test(ua)
          ? "Windows"
          : /Mac OS X|Macintosh/.test(ua)
            ? "Mac"
            : /CrOS/.test(ua)
              ? "ChromeOS"
              : /Linux/.test(ua)
                ? "Linux"
                : "";

  return os ? `${browser} on ${os}` : browser;
}

/* ---- the assistant's rate limit ---- */

export const CHAT_LIMITS = { perHour: 30, perDay: 150 } as const;

/** Which limit a user has hit, if any, given their recent message counts. */
export function chatLimitHit(
  lastHour: number,
  lastDay: number
): "hour" | "day" | null {
  if (lastDay >= CHAT_LIMITS.perDay) return "day";
  if (lastHour >= CHAT_LIMITS.perHour) return "hour";
  return null;
}

/** The note sent to the model is capped so one huge note can't run up cost. */
export const MAX_NOTE_CHARS = 20_000;
