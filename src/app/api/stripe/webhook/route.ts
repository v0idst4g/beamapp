import { NextResponse, type NextRequest } from "next/server";
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { deviceLimitFrom } from "@/lib/access";
import { parsePlanId } from "@/lib/pricing";

// The webhook must verify the raw, unparsed body — keep it on the Node runtime.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function customerIdOf(
  customer: string | Stripe.Customer | Stripe.DeletedCustomer | null
): string | null {
  if (!customer) return null;
  return typeof customer === "string" ? customer : customer.id;
}

/**
 * Copy what a subscription entitles the account to onto its profile: the
 * status, the plan, how many devices it allows and when the term ends.
 * The plan and device count come from the metadata checkout wrote, and the
 * device count is re-read from the price sheet so it can't drift from it.
 */
async function syncSubscription(sub: Stripe.Subscription) {
  const customerId = customerIdOf(sub.customer);
  if (!customerId) return;

  const plan = parsePlanId(sub.metadata?.plan);
  await createAdminClient()
    .from("profiles")
    .update({
      subscription_status: sub.status,
      plan: plan?.id ?? null,
      device_limit: plan?.devices ?? deviceLimitFrom(sub.metadata?.devices),
      current_period_end: sub.current_period_end
        ? new Date(sub.current_period_end * 1000).toISOString()
        : null,
    })
    .eq("stripe_customer_id", customerId);
}

export async function POST(req: NextRequest) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json(
      { error: "webhook_not_configured" },
      { status: 500 }
    );
  }

  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "missing_signature" }, { status: 400 });
  }

  const rawBody = await req.text();

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(rawBody, signature, secret);
  } catch {
    return NextResponse.json(
      { error: "signature_verification_failed" },
      { status: 400 }
    );
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        if (session.subscription) {
          const subId =
            typeof session.subscription === "string"
              ? session.subscription
              : session.subscription.id;
          await syncSubscription(
            await getStripe().subscriptions.retrieve(subId)
          );
        }
        break;
      }

      case "customer.subscription.created":
      case "customer.subscription.updated": {
        await syncSubscription(event.data.object as Stripe.Subscription);
        break;
      }

      case "customer.subscription.deleted": {
        const sub = event.data.object as Stripe.Subscription;
        const customerId = customerIdOf(sub.customer);
        if (customerId) {
          await createAdminClient()
            .from("profiles")
            .update({
              subscription_status: "canceled",
              plan: null,
              device_limit: 1,
              current_period_end: null,
            })
            .eq("stripe_customer_id", customerId);
        }
        break;
      }

      default:
        // Unhandled event types are acknowledged so Stripe stops retrying.
        break;
    }
  } catch (err) {
    // Return 500 so Stripe retries; keep the detail in the server log only.
    console.error("Stripe webhook handler failed", err);
    return NextResponse.json({ error: "handler_error" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
