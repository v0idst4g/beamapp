"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

/**
 * Today's date as the app's day strip shows it (an amber tile for the
 * selected day), with a way to start today's page. It uses the visitor's
 * own date, so it is filled in after the page loads.
 */
export function FooterToday() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => setNow(new Date()), []);

  return (
    <div className="flex items-center gap-4">
      <div
        className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-accent text-accent-ink"
        aria-hidden="true"
      >
        <span className="text-[11px] leading-4">
          {now ? now.toLocaleDateString("en-GB", { weekday: "short" }).slice(0, 2) : " "}
        </span>
        <span className="text-lg font-medium leading-5 tabular-nums">
          {now ? now.getDate() : " "}
        </span>
      </div>
      <div className="min-h-12">
        <p className="text-sm leading-6 text-text">
          {now
            ? now.toLocaleDateString("en-GB", {
                weekday: "long",
                day: "numeric",
                month: "long",
              })
            : " "}
        </p>
        <Link href="/signup" className="link text-sm leading-6">
          Start today&apos;s page
        </Link>
      </div>
    </div>
  );
}
