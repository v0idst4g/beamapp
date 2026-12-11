import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { supabaseConfigured } from "@/lib/account";
import {
  authErrorMessage,
  checkHuman,
  siteOrigin,
  validEmail,
  type FormCheck,
} from "@/lib/auth-forms";

export const runtime = "nodejs";

/**
 * Ask for a password-reset email. Behind the captcha because it makes
 * Supabase send mail to whatever address is typed in.
 */
export async function POST(req: NextRequest) {
  let body: FormCheck & { email?: unknown };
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
  if (!supabaseConfigured()) {
    return NextResponse.json(
      { error: "unavailable", message: "Password reset isn't available right now." },
      { status: 503 }
    );
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(body.email, {
    redirectTo: `${siteOrigin(req)}/auth/callback?next=/reset-password`,
  });

  // Only a rate limit is worth reporting. Anything else gets the same answer
  // as success, so the form doesn't reveal which addresses have accounts.
  if (error && (error.status === 429 || /rate limit/i.test(error.message))) {
    return NextResponse.json(
      { error: "rate_limited", message: authErrorMessage(error) },
      { status: 429 }
    );
  }
  return NextResponse.json({ ok: true });
}
