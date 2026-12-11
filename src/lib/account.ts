import { createClient } from "@/lib/supabase/server";
import { deviceLimitFrom } from "@/lib/access";

/** Server only. The signed-in user and what their account has paid for. */

export type AccountProfile = {
  subscription_status: string | null;
  stripe_customer_id: string | null;
  plan: string | null;
  device_limit: number;
  current_period_end: string | null;
};

export function supabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

/**
 * The current account, or null when nobody is signed in. The profile always
 * comes from the database, never from anything the browser sends.
 */
export async function getAccount() {
  if (!supabaseConfigured()) return null;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from("profiles")
    .select(
      "subscription_status, stripe_customer_id, plan, device_limit, current_period_end"
    )
    .eq("id", user.id)
    .maybeSingle();

  const profile: AccountProfile = {
    subscription_status: data?.subscription_status ?? null,
    stripe_customer_id: data?.stripe_customer_id ?? null,
    plan: data?.plan ?? null,
    device_limit: deviceLimitFrom(data?.device_limit),
    current_period_end: data?.current_period_end ?? null,
  };

  return { supabase, user, profile };
}
