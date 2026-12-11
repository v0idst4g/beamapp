import { NextResponse, type NextRequest } from "next/server";
import { getAccount } from "@/lib/account";
import { describeDevice, hasAccess } from "@/lib/access";
import { registerDevice } from "@/lib/devices";

export const runtime = "nodejs";

/** Register the browser making this request as one of the account's devices. */
export async function POST(req: NextRequest) {
  const account = await getAccount();
  if (!account) {
    return NextResponse.json({ error: "auth_required" }, { status: 401 });
  }
  if (!hasAccess(account.profile.subscription_status)) {
    return NextResponse.json(
      { error: "subscription_required" },
      { status: 403 }
    );
  }

  const registered = await registerDevice(
    account.user.id,
    account.profile.device_limit,
    describeDevice(req.headers.get("user-agent"))
  );
  if (!registered) {
    return NextResponse.json({ error: "device_limit" }, { status: 409 });
  }
  return NextResponse.json({ ok: true });
}
