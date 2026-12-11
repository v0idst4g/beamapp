"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { LogoutIcon } from "@/components/icons";

/* The small interactive pieces of the account, device and paywall screens. */

/** Sign out, giving this browser's device slot back to the account first. */
export function useLogout() {
  const router = useRouter();
  return async function logout() {
    try {
      await fetch("/api/devices/current", { method: "DELETE" });
    } catch {
      /* signing out matters more than freeing the slot */
    }
    await createClient().auth.signOut();
    router.push("/");
    router.refresh();
  };
}

export function LogoutButton({ icon = false }: { icon?: boolean }) {
  const logout = useLogout();
  if (icon) {
    return (
      <button
        onClick={logout}
        aria-label="Log out"
        className="flex h-8 w-8 items-center justify-center rounded-lg text-text-faint transition-colors duration-150 ease-beam hover:bg-surface hover:text-text"
      >
        <LogoutIcon className="h-4 w-4" />
      </button>
    );
  }
  return (
    <button onClick={logout} className="btn-secondary h-9 px-4 text-sm">
      Log out
    </button>
  );
}

/** Open Stripe's billing portal: change plan, update card, cancel. */
export function ManageBillingButton({
  primary = false,
  className = "h-9 px-4 text-sm",
}: {
  primary?: boolean;
  className?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function open() {
    setBusy(true);
    setFailed(false);
    try {
      const res = await fetch("/api/stripe/portal", { method: "POST" });
      const data = await res.json();
      if (res.ok && data.url) {
        window.location.href = data.url;
        return;
      }
    } catch {
      /* fall through to the error state */
    }
    setBusy(false);
    setFailed(true);
  }

  return (
    <span className="inline-flex flex-col items-start gap-2">
      <button
        onClick={open}
        disabled={busy}
        className={`${primary ? "btn-primary" : "btn-secondary"} ${className} disabled:opacity-60`}
      >
        {busy ? "Opening…" : "Manage billing"}
      </button>
      {failed && (
        <span className="text-sm leading-5 text-danger">
          Couldn&apos;t open billing. Please try again.
        </span>
      )}
    </span>
  );
}

/**
 * Shown right after checkout. Stripe confirms the payment a moment after
 * sending the customer back, so wait for it instead of showing the paywall.
 */
export function CheckoutPending() {
  const router = useRouter();
  const [waiting, setWaiting] = useState(true);

  useEffect(() => {
    let tries = 0;
    const timer = setInterval(() => {
      tries += 1;
      if (tries > 10) {
        clearInterval(timer);
        setWaiting(false);
        return;
      }
      router.refresh();
    }, 2000);
    return () => clearInterval(timer);
  }, [router]);

  return (
    <div>
      <h1 className="display text-[32px] leading-10 text-text">
        {waiting ? "Setting up your plan" : "Still waiting on your payment"}
      </h1>
      <p className="mt-4 text-base leading-7 text-text-muted">
        {waiting
          ? "This takes a few seconds."
          : "The confirmation hasn't arrived yet. Refresh this page in a minute. If it still doesn't show, contact us and we'll sort it out."}
      </p>
    </div>
  );
}

/** A new browser on an account with a free slot: add it, then load the app. */
export function DeviceRegistrar() {
  const router = useRouter();
  const started = useRef(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    (async () => {
      try {
        const res = await fetch("/api/devices", { method: "POST" });
        // 409 means the last slot was just taken: the refresh shows the list.
        if (res.ok || res.status === 409) {
          router.refresh();
          return;
        }
      } catch {
        /* fall through to the error state */
      }
      setFailed(true);
    })();
  }, [router]);

  return (
    <div>
      <h1 className="display text-[32px] leading-10 text-text">
        {failed ? "Couldn't add this device" : "Adding this device"}
      </h1>
      <p className="mt-4 text-base leading-7 text-text-muted">
        {failed
          ? "Something went wrong on our side. Refresh the page to try again."
          : "One moment."}
      </p>
    </div>
  );
}

export type DeviceItem = {
  id: string;
  label: string;
  added: string;
  lastUsed: string;
  current: boolean;
};

/** The account's devices, each with a way to remove it and free its slot. */
export function DeviceList({ devices }: { devices: DeviceItem[] }) {
  const router = useRouter();
  const [removing, setRemoving] = useState<string | null>(null);

  async function remove(id: string) {
    setRemoving(id);
    try {
      await fetch(`/api/devices/${id}`, { method: "DELETE" });
    } catch {
      /* the refresh below shows whatever is true */
    }
    router.refresh();
    setRemoving(null);
  }

  if (devices.length === 0) {
    return (
      <p className="text-sm leading-5 text-text-faint">No devices signed in</p>
    );
  }

  return (
    <ul className="border-b border-border">
      {devices.map((d) => (
        <li
          key={d.id}
          className="flex items-center justify-between gap-4 border-t border-border py-3"
        >
          <div className="min-w-0">
            <div className="truncate text-sm font-medium leading-5 text-text">
              {d.label}
              {d.current && (
                <span className="ml-2 font-normal text-text-faint">
                  This device
                </span>
              )}
            </div>
            <div className="text-xs leading-5 text-text-faint">
              Added {d.added}, last used {d.lastUsed}
            </div>
          </div>
          <button
            onClick={() => remove(d.id)}
            disabled={removing !== null}
            className="btn-secondary h-8 shrink-0 px-3 text-xs disabled:opacity-60"
          >
            {removing === d.id ? "Removing…" : "Remove"}
          </button>
        </li>
      ))}
    </ul>
  );
}

/** Delete the account for good, behind a typed confirmation. */
export function DeleteAccount() {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/account/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirm: text }),
      });
      if (res.ok) {
        window.location.href = "/";
        return;
      }
      const data = await res.json().catch(() => null);
      setError(
        data?.error === "billing_cancel_failed"
          ? "We couldn't cancel your subscription, so nothing was deleted. Please try again, or contact us."
          : "Something went wrong and nothing was deleted. Please try again."
      );
    } catch {
      setError("Couldn't reach the server. Nothing was deleted.");
    }
    setBusy(false);
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="btn-secondary h-9 px-4 text-sm"
      >
        Delete account
      </button>
    );
  }

  return (
    <form onSubmit={submit} className="max-w-sm">
      <label
        htmlFor="confirm-delete"
        className="block text-sm leading-5 text-text-muted"
      >
        This cancels your plan and permanently deletes your notes, todos and
        assistant messages. It can&apos;t be undone. Type DELETE to confirm.
      </label>
      <input
        id="confirm-delete"
        value={text}
        onChange={(e) => setText(e.target.value)}
        autoComplete="off"
        className="input-beam mt-3 h-10 px-3 text-sm"
      />
      {error && <p className="mt-3 text-sm leading-5 text-danger">{error}</p>}
      <div className="mt-4 flex gap-2">
        <button
          type="submit"
          disabled={busy || text !== "DELETE"}
          className="h-9 rounded-lg bg-danger px-4 text-sm font-medium text-white transition-opacity duration-150 ease-beam disabled:opacity-40"
        >
          {busy ? "Deleting…" : "Delete everything"}
        </button>
        <button
          type="button"
          onClick={() => {
            setOpen(false);
            setText("");
            setError(null);
          }}
          className="btn-secondary h-9 px-4 text-sm"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
