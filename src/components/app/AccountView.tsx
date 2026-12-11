import Link from "next/link";
import type { ReactNode } from "react";
import {
  DeleteAccount,
  DeviceList,
  LogoutButton,
  ManageBillingButton,
  type DeviceItem,
} from "./AccountControls";

/** One ruled row of the account page: what it is, then the detail. */
function Row({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-3 border-t border-border py-8 sm:grid-cols-[160px_1fr] sm:gap-8">
      <h2 className="text-sm font-medium leading-6 text-text">{title}</h2>
      <div>{children}</div>
    </section>
  );
}

export type AccountViewProps = {
  email: string;
  /** "12 months, 2 devices", or null when there is no plan. */
  planLabel: string | null;
  /** "£89.99 every 12 months", or null. */
  priceLabel: string | null;
  /** "Paid until 29 May 2026", "Payment failed", "No plan". */
  statusLabel: string;
  hasBilling: boolean;
  deviceLimit: number;
  devices: DeviceItem[];
};

/**
 * Everything about the account in one place: the plan, the devices signed
 * in, a copy of your data, and the way out. Plain props, no data fetching.
 */
export function AccountView({
  email,
  planLabel,
  priceLabel,
  statusLabel,
  hasBilling,
  deviceLimit,
  devices,
}: AccountViewProps) {
  return (
    <div>
      <h1 className="display text-[40px] leading-[44px] text-text">Account</h1>
      <p className="mt-3 text-base leading-7 text-text-muted">{email}</p>

      <div className="mt-10 border-b border-border">
        <Row title="Plan">
          <p className="text-base leading-6 text-text">
            {planLabel ?? "No plan"}
          </p>
          <p className="mt-1 text-sm leading-5 text-text-muted">
            {[priceLabel, statusLabel].filter(Boolean).join(" · ")}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {hasBilling && <ManageBillingButton />}
            {!planLabel && (
              <Link href="/pricing" className="btn-primary h-9 px-4 text-sm">
                See plans
              </Link>
            )}
          </div>
        </Row>

        <Row title="Devices">
          <p className="text-sm leading-6 text-text-muted">
            <span className="tabular-nums text-text">
              {devices.length} of {deviceLimit}
            </span>{" "}
            in use. Each browser you sign in from counts as one device.
          </p>
          <div className="mt-4">
            <DeviceList devices={devices} />
          </div>
        </Row>

        <Row title="Your data">
          <p className="text-sm leading-6 text-text-muted">
            Download every note, todo and assistant message as one JSON file.
          </p>
          <a
            href="/api/account/export"
            download
            className="btn-secondary mt-4 h-9 px-4 text-sm"
          >
            Download a copy
          </a>
        </Row>

        <Row title="Log out">
          <p className="text-sm leading-6 text-text-muted">
            Logging out also frees this device&apos;s slot on your plan.
          </p>
          <div className="mt-4">
            <LogoutButton />
          </div>
        </Row>

        <Row title="Delete account">
          <DeleteAccount />
        </Row>
      </div>
    </div>
  );
}
