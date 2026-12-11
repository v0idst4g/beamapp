import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAccount } from "@/lib/account";
import { currentDeviceId, listDevices } from "@/lib/devices";
import {
  describePlan,
  describeStatus,
  presentDevices,
} from "@/lib/present";
import { AppShell } from "@/components/app/Gates";
import { AccountView } from "@/components/app/AccountView";

export const metadata: Metadata = {
  title: "Account",
};

export const dynamic = "force-dynamic";

/**
 * The account page works with or without an active plan, so someone whose
 * subscription has ended can still download or delete what they wrote.
 */
export default async function AccountPage() {
  const account = await getAccount();
  if (!account) redirect("/login");
  const { user, profile } = account;

  const [devices, currentId] = await Promise.all([
    listDevices(user.id),
    currentDeviceId(),
  ]);
  const { planLabel, priceLabel } = describePlan(
    profile.plan,
    profile.subscription_status
  );

  return (
    <AppShell wide backToApp>
      <AccountView
        email={user.email ?? ""}
        planLabel={planLabel}
        priceLabel={priceLabel}
        statusLabel={describeStatus(
          profile.subscription_status,
          profile.current_period_end
        )}
        hasBilling={Boolean(profile.stripe_customer_id)}
        deviceLimit={profile.device_limit}
        devices={presentDevices(devices, currentId)}
      />
    </AppShell>
  );
}
