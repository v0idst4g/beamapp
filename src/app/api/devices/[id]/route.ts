import { NextResponse, type NextRequest } from "next/server";
import { getAccount } from "@/lib/account";
import { currentDeviceId, removeDevice } from "@/lib/devices";

export const runtime = "nodejs";

/**
 * Remove a device from the account, freeing its slot. `current` means the
 * browser making the request (used when logging out). Works without an
 * active subscription, so a lapsed account can still tidy up.
 */
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const account = await getAccount();
  if (!account) {
    return NextResponse.json({ error: "auth_required" }, { status: 401 });
  }

  const { id } = await params;
  const target = id === "current" ? await currentDeviceId() : id;
  if (target) {
    // Scoped to the signed-in user, so one account can't remove another's.
    await removeDevice(account.user.id, target);
  }
  return NextResponse.json({ ok: true });
}
