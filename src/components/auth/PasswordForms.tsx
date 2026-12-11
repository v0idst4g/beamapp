"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Logo } from "@/components/Logo";
import { MailIcon } from "@/components/icons";

const labelClass = "mb-2 block text-sm leading-5 text-text-muted";

/** Step one: ask for a reset link by email. */
export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { error } = await createClient().auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
      });
      if (error?.status === 429) {
        setError("Please wait a minute before asking for another link.");
      } else if (error) {
        setError("Something went wrong. Please try again.");
      } else {
        setSentTo(email);
      }
    } catch {
      setError("Couldn't reach the server. Please try again.");
    }
    setLoading(false);
  }

  if (sentTo) {
    return (
      <div>
        <MailIcon className="h-5 w-5 text-text-faint" />
        <h1 className="mt-4 text-xl font-medium leading-7 text-text">
          Check your inbox
        </h1>
        {/* The same message whether or not the address has an account. */}
        <p className="mt-2 text-sm leading-6 text-text-muted">
          If <span className="text-text">{sentTo}</span> has a Beam account, a
          link to reset the password is on its way. Open it on this device.
        </p>
        <Link href="/login" className="link mt-6 inline-block text-sm">
          Back to log in
        </Link>
      </div>
    );
  }

  return (
    <div>
      <Logo />
      <h1 className="mt-8 text-xl font-medium leading-7 text-text">
        Reset your password
      </h1>
      <p className="mt-2 text-sm leading-6 text-text-muted">
        Enter your email and we&apos;ll send you a link to set a new one.
      </p>

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="email" className={labelClass}>
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input-beam h-10 px-3 text-sm"
            placeholder="you@example.com"
          />
        </div>

        {error && (
          <p className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-sm leading-5 text-danger">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="btn-primary h-10 w-full px-5 text-sm disabled:opacity-60"
        >
          {loading ? "Sending…" : "Send reset link"}
        </button>
      </form>

      <p className="mt-6 text-sm leading-5 text-text-muted">
        Remembered it?{" "}
        <Link href="/login" className="link">
          Log in
        </Link>
      </p>
    </div>
  );
}

/** Step two: arrived from the emailed link, set the new password. */
export function ResetPasswordForm() {
  const router = useRouter();
  // The emailed link signs the person in; without that there is nothing to do.
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data } = await createClient().auth.getUser();
        if (active) setSignedIn(Boolean(data.user));
      } catch {
        if (active) setSignedIn(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { error } = await createClient().auth.updateUser({ password });
      if (error) {
        setError(error.message);
        setLoading(false);
        return;
      }
      router.push("/app");
      router.refresh();
    } catch {
      setError("Couldn't reach the server. Please try again.");
      setLoading(false);
    }
  }

  if (signedIn === null) {
    return <div className="h-[280px]" />;
  }

  if (!signedIn) {
    return (
      <div>
        <Logo />
        <h1 className="mt-8 text-xl font-medium leading-7 text-text">
          This link has expired
        </h1>
        <p className="mt-2 text-sm leading-6 text-text-muted">
          Reset links work once and only for a short time. Ask for a new one
          and open it on this device.
        </p>
        <Link
          href="/forgot-password"
          className="btn-primary mt-6 h-10 w-full px-5 text-sm"
        >
          Send a new link
        </Link>
      </div>
    );
  }

  return (
    <div>
      <Logo />
      <h1 className="mt-8 text-xl font-medium leading-7 text-text">
        Set a new password
      </h1>

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="password" className={labelClass}>
            New password
          </label>
          <input
            id="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input-beam h-10 px-3 text-sm"
            placeholder="At least 8 characters"
          />
        </div>

        {error && (
          <p className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-sm leading-5 text-danger">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="btn-primary h-10 w-full px-5 text-sm disabled:opacity-60"
        >
          {loading ? "Saving…" : "Save password"}
        </button>
      </form>
    </div>
  );
}
