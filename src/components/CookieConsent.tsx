"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  getConsent,
  saveConsent,
  OPEN_PREFS_EVENT,
} from "@/lib/cookies";

type Category = {
  key: "essential" | "analytics" | "marketing";
  label: string;
  desc: string;
  locked?: boolean;
};

const CATEGORIES: Category[] = [
  {
    key: "essential",
    label: "Strictly necessary",
    desc: "Required to sign in, keep you logged in, and process payments. Always on.",
    locked: true,
  },
  {
    key: "analytics",
    label: "Analytics",
    desc: "Helps us understand how Beam is used so we can improve it. Off by default.",
  },
  {
    key: "marketing",
    label: "Marketing",
    desc: "Used to measure and personalise any future marketing. Off by default.",
  },
];

function Toggle({
  on,
  disabled,
  onChange,
}: {
  on: boolean;
  disabled?: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      disabled={disabled}
      onClick={() => !disabled && onChange(!on)}
      className={`relative h-5 w-9 shrink-0 rounded-full transition-colors duration-150 ease-beam ${
        on ? "bg-text" : "bg-surface-2"
      } ${disabled ? "cursor-not-allowed opacity-60" : ""}`}
    >
      <span
        className={`absolute left-0 top-0.5 h-4 w-4 rounded-full transition-transform duration-150 ease-beam ${
          on ? "translate-x-[18px] bg-bg" : "translate-x-0.5 bg-text-faint"
        }`}
      />
    </button>
  );
}

export function CookieConsent() {
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [showPrefs, setShowPrefs] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);

  useEffect(() => {
    setMounted(true);
    const existing = getConsent();
    if (!existing) {
      // A browser sending the Global Privacy Control signal has already
      // answered: record "reject non-essential" and don't ask. The cookie
      // policy promises this. Cookie settings can still be opened by hand.
      const gpc = (navigator as Navigator & { globalPrivacyControl?: boolean })
        .globalPrivacyControl;
      if (gpc) {
        saveConsent({ analytics: false, marketing: false });
      } else {
        setVisible(true);
      }
    } else {
      setAnalytics(existing.analytics);
      setMarketing(existing.marketing);
    }
    const reopen = () => {
      const c = getConsent();
      setAnalytics(c?.analytics ?? false);
      setMarketing(c?.marketing ?? false);
      setShowPrefs(true);
      setVisible(true);
    };
    window.addEventListener(OPEN_PREFS_EVENT, reopen);
    return () => window.removeEventListener(OPEN_PREFS_EVENT, reopen);
  }, []);

  function acceptAll() {
    saveConsent({ analytics: true, marketing: true });
    setVisible(false);
  }
  function rejectAll() {
    saveConsent({ analytics: false, marketing: false });
    setVisible(false);
  }
  function savePrefs() {
    saveConsent({ analytics, marketing });
    setVisible(false);
  }

  if (!mounted || !visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie consent"
      aria-modal="false"
      className="fixed bottom-4 left-4 right-4 z-[60] mx-auto max-w-md rounded-2xl border border-border-strong bg-surface p-5 sm:right-auto"
    >
      <h2 className="text-sm font-medium leading-5 text-text">Cookies</h2>

      <p className="mt-2 text-[13px] leading-5 text-text-muted">
        Beam uses the cookies it needs to sign you in and take payments.
        Analytics and marketing cookies stay off unless you turn them on. See
        the{" "}
        <Link href="/cookies" className="link">
          cookie policy
        </Link>
        .
      </p>

      {showPrefs && (
        <div className="mt-4 space-y-3 border-t border-border pt-4">
          {CATEGORIES.map((cat) => {
            const on =
              cat.key === "essential"
                ? true
                : cat.key === "analytics"
                  ? analytics
                  : marketing;
            return (
              <div key={cat.key} className="flex items-start gap-3">
                <Toggle
                  on={on}
                  disabled={cat.locked}
                  onChange={(v) =>
                    cat.key === "analytics"
                      ? setAnalytics(v)
                      : setMarketing(v)
                  }
                />
                <div>
                  <div className="text-[13px] font-medium leading-5 text-text">
                    {cat.label}
                  </div>
                  <div className="text-xs leading-4 text-text-faint">
                    {cat.desc}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button onClick={acceptAll} className="btn-primary h-9 px-4 text-[13px]">
          Accept all
        </button>
        <button onClick={rejectAll} className="btn-secondary h-9 px-4 text-[13px]">
          Reject non-essential
        </button>
        {showPrefs ? (
          <button
            onClick={savePrefs}
            className="h-9 px-3 text-[13px] text-text-muted transition-colors duration-150 ease-beam hover:text-text"
          >
            Save choices
          </button>
        ) : (
          <button
            onClick={() => setShowPrefs(true)}
            className="h-9 px-3 text-[13px] text-text-muted transition-colors duration-150 ease-beam hover:text-text"
          >
            Manage
          </button>
        )}
      </div>
    </div>
  );
}
