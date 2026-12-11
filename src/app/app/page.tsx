import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAccount } from "@/lib/account";
import { hasAccess } from "@/lib/access";
import { deviceStatus } from "@/lib/devices";
import { presentDevices } from "@/lib/present";
import { Workspace } from "@/components/app/Workspace";
import {
  AppShell,
  DeviceGate,
  Paywall,
  type PaywallReason,
} from "@/components/app/Gates";
import {
  CheckoutPending,
  DeviceRegistrar,
} from "@/components/app/AccountControls";
import type { ChatMessage } from "@/lib/types";

export const metadata: Metadata = {
  title: "Your day",
};

// Always render fresh for the signed-in user.
export const dynamic = "force-dynamic";

export default async function AppPage({
  searchParams,
}: {
  searchParams: Promise<{ checkout?: string }>;
}) {
  // Middleware guards this route; this also covers Supabase not being set up.
  const account = await getAccount();
  if (!account) redirect("/login");
  const { supabase, user, profile } = account;
  const status = profile.subscription_status;

  // 1. The workspace is for accounts with a plan in good standing.
  if (!hasAccess(status)) {
    const { checkout } = await searchParams;
    if (checkout === "success") {
      return (
        <AppShell>
          <CheckoutPending />
        </AppShell>
      );
    }
    const reason: PaywallReason =
      status === "past_due" || status === "unpaid"
        ? "payment_failed"
        : status
          ? "ended"
          : "new";
    return (
      <AppShell>
        <Paywall reason={reason} />
      </AppShell>
    );
  }

  // 2. On as many devices as the plan covers.
  const { state, devices, currentId } = await deviceStatus(
    user.id,
    profile.device_limit
  );
  if (state === "register") {
    return (
      <AppShell>
        <DeviceRegistrar />
      </AppShell>
    );
  }
  if (state === "full") {
    return (
      <AppShell>
        <DeviceGate
          devices={presentDevices(devices, currentId)}
          limit={profile.device_limit}
        />
      </AppShell>
    );
  }

  // The 50 most recent messages, shown oldest first.
  const { data: messages } = await supabase
    .from("messages")
    .select("id, user_id, role, content, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <Workspace
      subscriptionStatus={status}
      initialMessages={((messages ?? []) as ChatMessage[]).reverse()}
    />
  );
}
