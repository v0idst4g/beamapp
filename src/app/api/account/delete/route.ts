import { NextResponse, type NextRequest } from "next/server";
import { cookies } from "next/headers";
import { getAccount } from "@/lib/account";
import { getStripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { DEVICE_COOKIE } from "@/lib/devices";

export const runtime = "nodejs";

/**
 * Delete the account and everything in it. Billing is stopped first: if the
 * subscription can't be cancelled, nothing is deleted, so nobody ends up
 * paying for an account that no longer exists.
 */
export async function POST(req: NextRequest) {
  let body: { confirm?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }
  if (body.confirm !== "DELETE") {
    return NextResponse.json({ error: "not_confirmed" }, { status: 400 });
  }

  const account = await getAccount();
  if (!account) {
    return NextResponse.json({ error: "auth_required" }, { status: 401 });
  }
  const { supabase, user, profile } = account;

  if (profile.stripe_customer_id) {
    try {
      // Deleting the Stripe customer cancels any active subscription at once.
      await getStripe().customers.del(profile.stripe_customer_id);
    } catch (err) {
      const alreadyGone =
        typeof err === "object" &&
        err !== null &&
        "code" in err &&
        (err as { code?: string }).code === "resource_missing";
      if (!alreadyGone) {
        console.error("Could not cancel billing before account deletion", err);
        return NextResponse.json(
          { error: "billing_cancel_failed" },
          { status: 502 }
        );
      }
    }
  }

  // Notes, todos, messages, devices and the profile all cascade from the user.
  const { error } = await createAdminClient().auth.admin.deleteUser(user.id);
  if (error) {
    console.error("Account deletion failed", error);
    return NextResponse.json({ error: "delete_failed" }, { status: 500 });
  }

  // Clear this browser's session and device cookies.
  try {
    await supabase.auth.signOut();
  } catch {
    /* the user no longer exists; the cookies are cleared either way */
  }
  (await cookies()).delete(DEVICE_COOKIE);

  return NextResponse.json({ ok: true });
}
