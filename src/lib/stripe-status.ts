import { getStripe } from "@/lib/stripe";

/**
 * Server only. Whether Stripe will currently accept a payment for this
 * account, read from Stripe itself rather than from a switch someone has to
 * remember to flip. The pricing page uses it to say so honestly, before
 * anyone signs up expecting to pay: the notice appears when Stripe has
 * charges turned off (for example during an account review) and goes away
 * by itself when they are turned back on.
 */

const TTL_MS = 5 * 60 * 1000;
let cached: { at: number; available: boolean } | null = null;

export async function checkoutAvailable(): Promise<boolean> {
  // No key at all (local development, or billing not set up yet).
  if (!process.env.STRIPE_SECRET_KEY) return false;

  if (cached && Date.now() - cached.at < TTL_MS) return cached.available;

  try {
    const account = await getStripe().accounts.retrieve();
    cached = { at: Date.now(), available: account.charges_enabled === true };
    return cached.available;
  } catch {
    // Couldn't ask (a network blip, or a key without permission to read the
    // account). Don't claim an outage we can't confirm: if checkout really
    // is down, the attempt itself fails and says so.
    return true;
  }
}
