import { cookies } from "next/headers";
import { createAdminClient } from "@/lib/supabase/admin";
import { decideDevice, type DeviceState } from "@/lib/access";

/**
 * Server only. Each browser signed in to an account is a device, identified
 * by an httpOnly cookie holding its row id. A plan allows a set number of
 * them. Devices are registered and removed here with the service role, so
 * the limit can't be bypassed from the browser.
 */

export const DEVICE_COOKIE = "beam_device";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const HOUR = 60 * 60 * 1000;

export type Device = {
  id: string;
  label: string;
  created_at: string;
  last_seen_at: string;
};

/** This browser's device id, if it has a well-formed one. */
export async function currentDeviceId(): Promise<string | null> {
  const value = (await cookies()).get(DEVICE_COOKIE)?.value;
  return value && UUID.test(value) ? value : null;
}

export async function listDevices(userId: string): Promise<Device[]> {
  const { data } = await createAdminClient()
    .from("devices")
    .select("id, label, created_at, last_seen_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: true });
  return (data ?? []) as Device[];
}

/** Where this browser stands against the account's device limit. */
export async function deviceStatus(
  userId: string,
  limit: number
): Promise<{ state: DeviceState; devices: Device[]; currentId: string | null }> {
  const [devices, currentId] = await Promise.all([
    listDevices(userId),
    currentDeviceId(),
  ]);
  const state = decideDevice(
    devices.map((d) => d.id),
    currentId,
    limit
  );

  // Keep "last used" roughly fresh without writing on every request.
  const current = devices.find((d) => d.id === currentId);
  if (
    state === "ok" &&
    current &&
    Date.now() - new Date(current.last_seen_at).getTime() > HOUR
  ) {
    await createAdminClient()
      .from("devices")
      .update({ last_seen_at: new Date().toISOString() })
      .eq("id", current.id);
  }

  return { state, devices, currentId };
}

/**
 * Register this browser as a device if the plan has a free slot, and give it
 * its cookie. Only callable from a Route Handler (it sets a cookie).
 */
export async function registerDevice(
  userId: string,
  limit: number,
  label: string
): Promise<boolean> {
  const { state } = await deviceStatus(userId, limit);
  if (state === "ok") return true;
  if (state === "full") return false;

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("devices")
    .insert({ user_id: userId, label })
    .select("id")
    .single();
  if (error || !data) return false;

  // Two browsers registering at the same moment could both see a free slot.
  // Count again and back out if this one tipped the account over.
  const { count } = await admin
    .from("devices")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId);
  if ((count ?? 0) > limit) {
    await admin.from("devices").delete().eq("id", data.id);
    return false;
  }

  (await cookies()).set(DEVICE_COOKIE, data.id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 400,
  });
  return true;
}

/** Remove one of the account's devices, freeing its slot. */
export async function removeDevice(userId: string, id: string): Promise<void> {
  if (!UUID.test(id)) return;
  await createAdminClient()
    .from("devices")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);

  if (id === (await currentDeviceId())) {
    (await cookies()).delete(DEVICE_COOKIE);
  }
}
