"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { PasswordInput } from "./AuthForm";
import { Captcha, type CaptchaValue } from "./Captcha";

const labelClass = "block text-sm leading-5 text-text-muted";
const errorClass =
  "rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-sm leading-5 text-danger";

/** Step one: ask for a reset link by email. */
export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [captcha, setCaptcha] = useState<CaptchaValue>({ token: "", answer: "" });
  const [captchaRound, setCaptchaRound] = useState(0);
  // A field people never see; only scripts fill it in.
  const [website, setWebsite] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, captcha, website }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok) {
        setSentTo(email);
      } else if (
        data?.error === "captcha_failed" ||
        data?.error === "captcha_expired"
      ) {
        setCaptchaRound((r) => r + 1);
        setError(
          data.error === "captcha_expired"
            ? "The quick check timed out. Here is a new one."
            : "That wasn't the ringed number. Here is a new one."
        );
      } else {
        setError(data?.message ?? "Something went wrong. Please try again.");
      }
    } catch {
      setError("Couldn't reach the server. Check your connection and try again.");
    }
    setLoading(false);
  }

  if (sentTo) {
    return (
      <div>
        <h1 className="display text-[32px] leading-10 text-text">
          Check your inbox
        </h1>
        {/* The same message whether or not the address has an account. */}
        <p className="mt-3 text-[15px] leading-6 text-text-muted">
          If <span className="text-text">{sentTo}</span> has a Beam account, a
          link to reset the password is on its way. Open it on this device.
          It can take a minute, and may land in spam.
        </p>
        <Link href="/login" className="link mt-8 inline-block text-sm">
          Back to log in
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="display text-[36px] leading-[40px] text-text">
        Reset your password
      </h1>
      <p className="mt-3 text-[15px] leading-6 text-text-muted">
        Enter your email and we&apos;ll send you a link to set a new one.
      </p>

      <form onSubmit={onSubmit} className="mt-8 space-y-5">
        <div className="space-y-2">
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
            className="input-beam h-11 px-3 text-[15px]"
            placeholder="you@example.com"
          />
        </div>

        <Captcha onChange={setCaptcha} reloadKey={captchaRound} />
        <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
          <label htmlFor="website">Website</label>
          <input
            id="website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </div>

        {error && (
          <p role="alert" className={errorClass}>
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="btn-primary h-11 w-full px-5 text-[15px] disabled:opacity-60"
        >
          {loading ? "Sending…" : "Send reset link"}
        </button>
      </form>

      <p className="mt-8 border-t border-border pt-6 text-sm leading-5 text-text-muted">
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
        setError(
          /different from the old/i.test(error.message)
            ? "Choose a password you haven't used here before."
            : "That password wasn't accepted. Use at least 8 characters."
        );
        setLoading(false);
        return;
      }
      router.push("/app");
      router.refresh();
    } catch {
      setError("Couldn't reach the server. Check your connection and try again.");
      setLoading(false);
    }
  }

  if (signedIn === null) {
    return <div className="h-[280px]" />;
  }

  if (!signedIn) {
    return (
      <div>
        <h1 className="display text-[32px] leading-10 text-text">
          This link has expired
        </h1>
        <p className="mt-3 text-[15px] leading-6 text-text-muted">
          Reset links work once and only for a short time. Ask for a new one
          and open it on this device.
        </p>
        <Link
          href="/forgot-password"
          className="btn-primary mt-8 h-11 w-full px-5 text-[15px]"
        >
          Send a new link
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="display text-[36px] leading-[40px] text-text">
        Set a new password
      </h1>

      <form onSubmit={onSubmit} className="mt-8 space-y-5">
        <div className="space-y-2">
          <label htmlFor="password" className={labelClass}>
            New password
          </label>
          <PasswordInput
            id="password"
            value={password}
            onChange={setPassword}
            autoComplete="new-password"
            placeholder="At least 8 characters"
          />
        </div>

        {error && (
          <p role="alert" className={errorClass}>
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="btn-primary h-11 w-full px-5 text-[15px] disabled:opacity-60"
        >
          {loading ? "Saving…" : "Save password"}
        </button>
      </form>
    </div>
  );
}
