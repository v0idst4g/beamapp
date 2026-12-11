"use client";

import Link from "next/link";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LogoutButton } from "./AccountControls";

/** Subscription state as quiet text with a small status dot. */
function statusOf(status: string | null): { label: string; dot: string } {
  if (status === "trialing") return { label: "Trial", dot: "bg-success" };
  if (status === "active") return { label: "Active", dot: "bg-success" };
  if (status === "past_due" || status === "unpaid") {
    return { label: "Payment failed", dot: "bg-danger" };
  }
  return { label: "No plan", dot: "bg-text-faint" };
}

export function AppHeader({
  subscriptionStatus,
}: {
  subscriptionStatus: string | null;
}) {
  const status = statusOf(subscriptionStatus);

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-border px-4">
      <Logo href="/app" />

      <div className="flex items-center gap-4">
        <span className="hidden items-center gap-2 text-xs text-text-faint sm:inline-flex">
          <span className={`h-1.5 w-1.5 rounded-full ${status.dot}`} />
          {status.label}
        </span>

        {/* Plan, billing, devices, export and delete all live on one page. */}
        <Link
          href="/app/account"
          className="text-sm text-text-muted transition-colors duration-150 ease-beam hover:text-text"
        >
          Account
        </Link>

        <div className="flex items-center gap-1">
          <ThemeToggle />
          <LogoutButton icon />
        </div>
      </div>
    </header>
  );
}
