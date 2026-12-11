"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { safeNext } from "@/lib/redirect";
import { EyeIcon, EyeOffIcon } from "@/components/icons";
import { Captcha, type CaptchaValue } from "./Captcha";

type Mode = "login" | "signup";

const labelClass = "block text-sm leading-5 text-text-muted";
const errorClass =
  "rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-sm leading-5 text-danger";

/** A password box with a show / hide button. */
export function PasswordInput({
  id,
  value,
  onChange,
  autoComplete,
  placeholder,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
  placeholder?: string;
}) {
  const [shown, setShown] = useState(false);
  return (
    <div className="relative">
      <input
        id={id}
        type={shown ? "text" : "password"}
        autoComplete={autoComplete}
        required
        minLength={8}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="input-beam h-11 pl-3 pr-11 text-[15px]"
        placeholder={placeholder}
      />
      <button
        type="button"
        onClick={() => setShown((s) => !s)}
        aria-label={shown ? "Hide password" : "Show password"}
        aria-pressed={shown}
        className="absolute right-1.5 top-1.5 flex h-8 w-8 items-center justify-center rounded-lg text-text-faint transition-colors duration-150 ease-beam hover:text-text"
      >
        {shown ? (
          <EyeOffIcon className="h-[18px] w-[18px]" />
        ) : (
          <EyeIcon className="h-[18px] w-[18px]" />
        )}
      </button>
    </div>
  );
}

/**
 * What someone sees after signing up: where the email went, and what to do
 * if it doesn't arrive. Includes the one case that looks like a fault but
 * isn't: an address that already has an account gets no email.
 */
function CheckInbox({ email, next }: { email: string; next: string }) {
  const [cooldown, setCooldown] = useState(60);
  const [state, setState] = useState<"idle" | "sending" | "sent" | "failed">(
    "idle"
  );

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  async function resend() {
    setState("sending");
    try {
      const { error } = await createClient().auth.resend({
        type: "signup",
        email,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/confirm?next=${encodeURIComponent(next)}`,
        },
      });
      setState(error ? "failed" : "sent");
    } catch {
      setState("failed");
    }
    setCooldown(60);
  }

  return (
    <div>
      <h1 className="display text-[32px] leading-10 text-text">
        Check your inbox
      </h1>
      <p className="mt-3 text-[15px] leading-6 text-text-muted">
        We sent a confirmation link to{" "}
        <span className="text-text">{email}</span>. Open it on this device to
        finish creating your account.
      </p>

      <div className="mt-8 border-t border-border pt-6">
        <h2 className="text-sm font-medium leading-5 text-text">
          Nothing after a couple of minutes?
        </h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-text-muted">
          <li>Look in your spam or junk folder.</li>
          <li>
            If this address already has a Beam account, no email is sent.{" "}
            <Link href="/login" className="link">
              Log in
            </Link>{" "}
            or{" "}
            <Link href="/forgot-password" className="link">
              reset your password
            </Link>{" "}
            instead.
          </li>
          <li>Check the address above for typos.</li>
        </ul>

        <button
          type="button"
          onClick={resend}
          disabled={cooldown > 0 || state === "sending"}
          className="btn-secondary mt-6 h-10 px-4 text-sm disabled:opacity-60"
        >
          {state === "sending"
            ? "Sending…"
            : cooldown > 0
              ? `Send it again in ${cooldown}s`
              : "Send it again"}
        </button>
        {state === "sent" && (
          <p className="mt-3 text-sm leading-5 text-text-muted">
            Sent again. It can take a minute to arrive.
          </p>
        )}
        {state === "failed" && (
          <p className="mt-3 text-sm leading-5 text-danger">
            We couldn&apos;t send it again just now. Wait a few minutes, or
            contact us.
          </p>
        )}
      </div>
    </div>
  );
}

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const params = useSearchParams();
  // `next` comes from the URL: only ever follow it to a path on this site.
  const next = safeNext(params.get("next"));

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [captcha, setCaptcha] = useState<CaptchaValue>({ token: "", answer: "" });
  const [captchaRound, setCaptchaRound] = useState(0);
  // A field people never see; only scripts fill it in.
  const [website, setWebsite] = useState("");
  const [loading, setLoading] = useState(false);
  // An emailed link that had expired or been used sends people back here.
  const [error, setError] = useState<string | null>(
    params.get("error") === "confirmation_failed"
      ? "That link has expired or was already used. Log in, or ask for a new one."
      : null
  );
  const [sentTo, setSentTo] = useState<string | null>(null);

  const isSignup = mode === "signup";
  const nextQuery = next !== "/app" ? `?next=${encodeURIComponent(next)}` : "";

  async function signUp() {
    const res = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, next, captcha, website }),
    });
    const data = await res.json().catch(() => null);

    if (!res.ok) {
      if (data?.error === "captcha_failed" || data?.error === "captcha_expired") {
        setCaptchaRound((r) => r + 1);
        setError(
          data.error === "captcha_expired"
            ? "The quick check timed out. Here is a new one."
            : "That wasn't the ringed number. Here is a new one."
        );
      } else {
        setError(data?.message ?? "Something went wrong. Please try again.");
      }
      setLoading(false);
      return;
    }

    // With email confirmation off, the account is signed in already.
    if (data?.signedIn) {
      router.push(next);
      router.refresh();
      return;
    }
    setSentTo(email);
    setLoading(false);
  }

  async function logIn() {
    const { error } = await createClient().auth.signInWithPassword({
      email,
      password,
    });
    if (error) {
      setError(
        /invalid login credentials/i.test(error.message)
          ? "That email and password don't match an account."
          : /not confirmed/i.test(error.message)
            ? "This address hasn't been confirmed yet. Open the link in the email we sent you."
            : "We couldn't log you in. Please try again."
      );
      setLoading(false);
      return;
    }
    router.push(next);
    router.refresh();
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await (isSignup ? signUp() : logIn());
    } catch {
      setError("Couldn't reach the server. Check your connection and try again.");
      setLoading(false);
    }
  }

  if (sentTo) {
    return <CheckInbox email={sentTo} next={next} />;
  }

  return (
    <div>
      <h1 className="display text-[36px] leading-[40px] text-text">
        {isSignup ? "Create your account" : "Log in"}
      </h1>
      <p className="mt-3 text-[15px] leading-6 text-text-muted">
        {isSignup
          ? "You'll pick a plan on the next step. Cancel anytime."
          : "Pick up where you left off."}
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

        <div className="space-y-2">
          <div className="flex items-baseline justify-between">
            <label htmlFor="password" className={labelClass}>
              Password
            </label>
            {!isSignup && (
              <Link
                href="/forgot-password"
                className="text-sm leading-5 text-text-faint transition-colors duration-150 ease-beam hover:text-text"
              >
                Forgot password?
              </Link>
            )}
          </div>
          <PasswordInput
            id="password"
            value={password}
            onChange={setPassword}
            autoComplete={isSignup ? "new-password" : "current-password"}
            placeholder={isSignup ? "At least 8 characters" : undefined}
          />
        </div>

        {isSignup && (
          <>
            <Captcha onChange={setCaptcha} reloadKey={captchaRound} />
            {/* Hidden from people and from screen readers; a script that
                fills in every field gives itself away here. */}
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
          </>
        )}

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
          {loading
            ? isSignup
              ? "Creating your account…"
              : "Logging in…"
            : isSignup
              ? "Create account"
              : "Log in"}
        </button>

        {isSignup && (
          <p className="text-xs leading-5 text-text-faint">
            By creating an account you agree to the{" "}
            <Link href="/terms" className="link !text-text-muted">
              terms
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="link !text-text-muted">
              privacy policy
            </Link>
            .
          </p>
        )}
      </form>

      <p className="mt-8 border-t border-border pt-6 text-sm leading-5 text-text-muted">
        {isSignup ? (
          <>
            Already have an account?{" "}
            <Link href={`/login${nextQuery}`} className="link">
              Log in
            </Link>
          </>
        ) : (
          <>
            New to Beam?{" "}
            <Link href={`/signup${nextQuery}`} className="link">
              Create an account
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
