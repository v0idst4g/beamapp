"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { safeNext } from "@/lib/redirect";
import { Logo } from "@/components/Logo";
import { MailIcon } from "@/components/icons";

type Mode = "login" | "signup";

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const params = useSearchParams();
  // `next` comes from the URL: only ever follow it to a path on this site.
  const next = safeNext(params.get("next"));

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  // An emailed link that had expired or been used sends people back here.
  const [error, setError] = useState<string | null>(
    params.get("error") === "confirmation_failed"
      ? "That link has expired or was already used. Log in, or ask for a new one."
      : null
  );
  const [sentTo, setSentTo] = useState<string | null>(null);

  const isSignup = mode === "signup";

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const supabase = createClient();

    try {
      if (isSignup) {
        const emailRedirectTo =
          typeof window !== "undefined"
            ? `${window.location.origin}/auth/confirm?next=${encodeURIComponent(next)}`
            : undefined;
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo },
        });
        if (error) throw error;

        // If confirmation is disabled, a session is returned immediately.
        if (data.session) {
          router.push(next);
          router.refresh();
          return;
        }
        setSentTo(email);
        setLoading(false);
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        router.push(next);
        router.refresh();
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong. Try again."
      );
      setLoading(false);
    }
  }

  if (sentTo) {
    return (
      <div>
        <MailIcon className="h-5 w-5 text-text-faint" />
        <h1 className="mt-4 text-xl font-medium leading-7 text-text">
          Check your inbox
        </h1>
        <p className="mt-2 text-sm leading-6 text-text-muted">
          We sent a confirmation link to{" "}
          <span className="text-text">{sentTo}</span>. Open it to finish
          setting up your account.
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
        {isSignup ? "Create your account" : "Log in"}
      </h1>

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="email"
            className="mb-2 block text-sm leading-5 text-text-muted"
          >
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
        <div>
          <div className="mb-2 flex items-baseline justify-between">
            <label
              htmlFor="password"
              className="block text-sm leading-5 text-text-muted"
            >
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
          <input
            id="password"
            type="password"
            autoComplete={isSignup ? "new-password" : "current-password"}
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input-beam h-10 px-3 text-sm"
            placeholder={isSignup ? "At least 8 characters" : undefined}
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
          {loading
            ? isSignup
              ? "Creating…"
              : "Logging in…"
            : isSignup
              ? "Create account"
              : "Log in"}
        </button>
      </form>

      <p className="mt-6 text-sm leading-5 text-text-muted">
        {isSignup ? (
          <>
            Already have an account?{" "}
            <Link
              href={`/login${next !== "/app" ? `?next=${encodeURIComponent(next)}` : ""}`}
              className="link"
            >
              Log in
            </Link>
          </>
        ) : (
          <>
            New to Beam?{" "}
            <Link
              href={`/signup${next !== "/app" ? `?next=${encodeURIComponent(next)}` : ""}`}
              className="link"
            >
              Create an account
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
