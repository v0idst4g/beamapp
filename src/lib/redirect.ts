/**
 * The `next` query parameter says where to go after signing in or confirming
 * an email. It comes from the URL, so it must never be trusted as-is: an
 * absolute URL here would turn the sign-in flow into an open redirect.
 * Only same-site paths are allowed; anything else falls back.
 */
export function safeNext(
  next: string | null | undefined,
  fallback = "/app"
): string {
  if (!next) return fallback;
  // Must be a path on this site: "/app", "/pricing?plan=gbp-12-1".
  // "//host" and "/\host" are treated as other sites by browsers.
  if (!next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) {
    return fallback;
  }
  // No control characters or backslashes anywhere in the path.
  if (/[\u0000-\u001f\\]/.test(next)) return fallback;
  return next;
}
