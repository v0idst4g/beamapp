import { NextResponse, type NextRequest } from "next/server";
import { getStripe } from "@/lib/stripe";
import { checkoutAvailable } from "@/lib/stripe-status";
import { createAdminClient } from "@/lib/supabase/admin";
import { getAccount } from "@/lib/account";
import { hasSubscription } from "@/lib/access";
import {
  REGIONS,
  deviceLabel,
  parsePlanId,
  termLabel,
} from "@/lib/pricing";

export const runtime = "nodejs";

function siteUrl(req: NextRequest): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL ||
    req.headers.get("origin") ||
    new URL(req.url).origin
  );
}

export async function POST(req: NextRequest) {
  let body: { plan?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }

  // The browser only names a plan ("gbp-12-1"). The amount always comes from
  // the price sheet on the server, never from the request.
  const plan = parsePlanId(typeof body.plan === "string" ? body.plan : null);
  if (!plan) {
    return NextResponse.json({ error: "invalid_plan" }, { status: 400 });
  }

  // Logged-out users are sent to sign up first, then back to checkout.
  const account = await getAccount();
  if (!account) {
    return NextResponse.json({ error: "auth_required" }, { status: 401 });
  }
  const { user, profile } = account;

  // One subscription per account. Someone who already has one changes or
  // cancels it in the billing portal instead of buying a second.
  if (hasSubscription(profile.subscription_status)) {
    return NextResponse.json({ error: "already_subscribed" }, { status: 409 });
  }

  // If Stripe isn't accepting payments for this account right now (for
  // example during an account review), say so instead of failing halfway.
  if (!(await checkoutAvailable())) {
    return NextResponse.json(
      { error: "checkout_unavailable" },
      { status: 503 }
    );
  }

  const stripe = getStripe();

  // Reuse the customer if we already have one on the profile, else create it.
  // Billing columns are server-only, so the write goes through the service role.
  let customerId = profile.stripe_customer_id;
  if (!customerId) {
    try {
      const customer = await stripe.customers.create({
        email: user.email ?? undefined,
        metadata: { supabase_user_id: user.id },
      });
      customerId = customer.id;
    } catch (err) {
      console.error("Stripe customer creation failed", err);
      return NextResponse.json({ error: "checkout_failed" }, { status: 502 });
    }
    await createAdminClient()
      .from("profiles")
      .update({ stripe_customer_id: customerId })
      .eq("id", user.id);
  }

  // One Stripe product, priced inline from the sheet, so there are no price
  // IDs to keep in step. Set STRIPE_PRODUCT_ID to bill against an existing
  // product; without it Stripe creates the product from the name below.
  const productId = process.env.STRIPE_PRODUCT_ID;
  const description = `${termLabel(plan.term)}, ${deviceLabel(plan.devices)}`;
  const recurring = {
    interval: "month" as const,
    interval_count: plan.term,
  };
  const priceData = productId
    ? {
        currency: REGIONS[plan.region].currency,
        unit_amount: plan.amount,
        recurring,
        product: productId,
      }
    : {
        currency: REGIONS[plan.region].currency,
        unit_amount: plan.amount,
        recurring,
        product_data: { name: `Beam (${description})` },
      };

  const planMetadata = {
    supabase_user_id: user.id,
    plan: plan.id,
    term_months: String(plan.term),
    devices: String(plan.devices),
  };

  const origin = siteUrl(req);
  try {
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer: customerId,
      client_reference_id: user.id,
      line_items: [{ price_data: priceData, quantity: 1 }],
      allow_promotion_codes: true,
      success_url: `${origin}/app?checkout=success`,
      cancel_url: `${origin}/pricing?checkout=cancelled`,
      metadata: planMetadata,
      subscription_data: { description, metadata: planMetadata },
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    // For example: a customer who already pays in one currency choosing a
    // plan in the other, which Stripe does not allow on one customer.
    console.error("Stripe checkout failed", err);
    return NextResponse.json({ error: "checkout_failed" }, { status: 502 });
  }
}
