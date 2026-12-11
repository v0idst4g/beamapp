import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { supabaseConfigured } from "@/lib/account";
import { safeNext } from "@/lib/redirect";
import {
  authErrorMessage,
  checkHuman,
  siteOrigin,
  validEmail,
  type FormCheck,
} from "@/lib/auth-forms";

export const runtime = "nodejs";

/**
 * Create an account. Sign-up goes through the server so the captcha is
 * checked here, where a script can't skip it, before Supabase is asked to
 * send a confirmation email.
 */
export async function POST(req: NextRequest) {
  let body: FormCheck & { email?: unknown; password?: unknown; next?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }

  const human = checkHuman(body);
  if (human !== "ok") {
    return NextResponse.json({ error: human }, { status: 400 });
  }

  if (!validEmail(body.email)) {
    return NextResponse.json(
      { error: "invalid", message: "That email address doesn't look right." },
      { status: 400 }
    );
  }
  if (typeof body.password !== "string" || body.password.length < 8) {
    return NextResponse.json(
      { error: "invalid", message: "Use a password of at least 8 characters." },
      { status: 400 }
    );
  }
  if (body.password.length > 200) {
    return NextResponse.json(
      { error: "invalid", message: "That password is too long." },
      { status: 400 }
    );
  }

  if (!supabaseConfigured()) {
    return NextResponse.json(
      { error: "unavailable", message: "Sign-up isn't available right now." },
      { status: 503 }
    );
  }

  const next = safeNext(typeof body.next === "string" ? body.next : null);
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: body.email,
    password: body.password,
    options: {
      emailRedirectTo: `${siteOrigin(req)}/auth/confirm?next=${encodeURIComponent(next)}`,
    },
  });

  if (error) {
    return NextResponse.json(
      { error: "signup_failed", message: authErrorMessage(error) },
      { status: error.status === 429 ? 429 : 400 }
    );
  }

  // With email confirmation off, Supabase signs the person in straight away
  // (the session cookies are already set on this response). Otherwise an
  // email is on its way. For an address that already has an account,
  // Supabase reports success and sends nothing; we say the same either way,
  // so the form can't be used to find out who has an account.
  return NextResponse.json({ ok: true, signedIn: Boolean(data.session) });
}
