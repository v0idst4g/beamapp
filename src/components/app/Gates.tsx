import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/Logo";
import {
  DeviceList,
  LogoutButton,
  ManageBillingButton,
  type DeviceItem,
} from "./AccountControls";

/**
 * The screens someone sees instead of the workspace: no plan yet, a plan
 * that has lapsed, or a plan whose device slots are all in use. They take
 * plain props so they can be rendered and checked on their own.
 */

/** The app header plus a single calm column, for gates and the account page. */
export function AppShell({
  children,
  wide = false,
  backToApp = false,
}: {
  children: ReactNode;
  wide?: boolean;
  backToApp?: boolean;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-border px-4">
        <Logo href="/app" />
        <div className="flex items-center gap-4">
          <Link
            href={backToApp ? "/app" : "/app/account"}
            className="text-sm text-text-muted transition-colors duration-150 ease-beam hover:text-text"
          >
            {backToApp ? "Back to today" : "Account"}
          </Link>
          <LogoutButton icon />
        </div>
      </header>
      <main
        className={`mx-auto w-full px-6 py-16 sm:py-24 ${
          wide ? "max-w-2xl" : "max-w-md"
        }`}
      >
        {children}
      </main>
    </div>
  );
}

export type PaywallReason =
  /** Signed up, never subscribed. */
  | "new"
  /** Had a plan; it was cancelled or ran out. */
  | "ended"
  /** Has a plan, but the last payment failed. */
  | "payment_failed";

export function Paywall({ reason }: { reason: PaywallReason }) {
  if (reason === "payment_failed") {
    return (
      <div>
        <h1 className="display text-[32px] leading-10 text-text">
          Your last payment didn&apos;t go through
        </h1>
        <p className="mt-4 text-base leading-7 text-text-muted">
          Update your payment details to keep using Beam. Your notes and todos
          are safe in the meantime.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ManageBillingButton primary className="h-11 px-5 text-sm" />
          <Link href="/app/account" className="btn-secondary h-11 px-5 text-sm">
            Account
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="display text-[32px] leading-10 text-text">
        {reason === "ended" ? "Your plan has ended" : "Pick a plan to start"}
      </h1>
      <p className="mt-4 text-base leading-7 text-text-muted">
        {reason === "ended"
          ? "Your notes and todos are still here. Choose a plan to keep writing, or download or delete your data from your account."
          : "Your account is ready. Beam is a paid app, so choose a plan to open your first page."}
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/pricing" className="btn-primary h-11 px-5 text-sm">
          See plans
        </Link>
        <Link href="/app/account" className="btn-secondary h-11 px-5 text-sm">
          Account
        </Link>
      </div>
    </div>
  );
}

/** Every device slot is taken: remove one, or move to a bigger plan. */
export function DeviceGate({
  devices,
  limit,
}: {
  devices: DeviceItem[];
  limit: number;
}) {
  const over = devices.length > limit;
  return (
    <div>
      <h1 className="display text-[32px] leading-10 text-text">
        {over
          ? `Your plan covers ${limit} ${limit === 1 ? "device" : "devices"}`
          : "This plan is in use on another device"}
      </h1>
      <p className="mt-4 text-base leading-7 text-text-muted">
        {over
          ? `${devices.length} are signed in. Remove ${devices.length - limit} to carry on, or change your plan to cover more.`
          : limit === 1
            ? "Your plan covers one device. Remove it below to use Beam here instead, or change your plan to cover more."
            : `All ${limit} of your plan's devices are signed in. Remove one to use Beam here, or change your plan to cover more.`}
      </p>
      <div className="mt-8">
        <DeviceList devices={devices} />
      </div>
      <div className="mt-8">
        <ManageBillingButton />
      </div>
    </div>
  );
}
