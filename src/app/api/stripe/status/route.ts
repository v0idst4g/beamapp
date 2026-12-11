import { NextResponse } from "next/server";
import { checkoutAvailable } from "@/lib/stripe-status";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Can Stripe take a payment right now? Used by the pricing page. */
export async function GET() {
  return NextResponse.json(
    { available: await checkoutAvailable() },
    { headers: { "Cache-Control": "no-store" } }
  );
}
