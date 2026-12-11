import type { NextRequest } from "next/server";
import { verifyCaptcha } from "@/lib/captcha";

/**
 * Server only. Shared checks for the forms that make Supabase send an email
 * (sign-up and password reset): a captcha, a honeypot field, and a tidy way
 * to turn Supabase's errors into something a person can act on.
 */

export type FormCheck = { captcha?: { token?: unknown; answer?: unknown }; website?: unknown };

/**
 * `website` is a field people never see. Anything typed in it came from a
 * script filling in every input it could find.
 */
export function checkHuman(body: FormCheck): "ok" | "captcha_failed" | "captcha_expired" {
  if (typeof body.website === "string" && body.website.trim() !== "") {
    return "captcha_failed";
  }
  const result = verifyCaptcha(body.captcha?.token, body.captcha?.answer);
  if (result === "ok") return "ok";
  return result === "expired" ? "captcha_expired" : "captcha_failed";
}

export function validEmail(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
  );
}

export function siteOrigin(req: NextRequest): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL ||
    req.headers.get("origin") ||
    new URL(req.url).origin
  );
}

/** Supabase's auth errors, in words that tell the person what to do next. */
export function authErrorMessage(error: { message?: string; status?: number }): string {
  const message = (error.message ?? "").toLowerCase();
  if (error.status === 429 || message.includes("rate limit")) {
    return "Too many emails have been sent in a short time. Please wait a few minutes and try again.";
  }
  if (message.includes("not authorized")) {
    return "We couldn't send an email to that address. Please contact us and we'll help.";
  }
  if (message.includes("password")) {
    return "That password isn't strong enough. Use at least 8 characters.";
  }
  if (message.includes("invalid") && message.includes("email")) {
    return "That email address doesn't look right.";
  }
  return "Something went wrong on our side. Please try again.";
}
