import { NextResponse } from "next/server";
import { getAccount } from "@/lib/account";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Everything the account holds, as one JSON file. Works without an active
 * subscription: your data stays yours after a plan ends.
 */
export async function GET() {
  const account = await getAccount();
  if (!account) {
    return NextResponse.json({ error: "auth_required" }, { status: 401 });
  }
  const { supabase, user, profile } = account;

  // Row Level Security limits each query to the signed-in user's own rows.
  const [notes, todos, messages] = await Promise.all([
    supabase
      .from("notes")
      .select("note_date, body, updated_at")
      .order("note_date", { ascending: true }),
    supabase
      .from("todos")
      .select("todo_date, text, done, due_date, sort_order, created_at")
      .order("todo_date", { ascending: true })
      .order("sort_order", { ascending: true }),
    supabase
      .from("messages")
      .select("role, content, created_at")
      .order("created_at", { ascending: true }),
  ]);

  if (notes.error || todos.error || messages.error) {
    return NextResponse.json({ error: "export_failed" }, { status: 500 });
  }

  const exportedAt = new Date().toISOString();
  const body = JSON.stringify(
    {
      exported_at: exportedAt,
      account: {
        email: user.email ?? null,
        created_at: user.created_at,
        plan: profile.plan,
        subscription_status: profile.subscription_status,
      },
      notes: notes.data,
      todos: todos.data,
      assistant_messages: messages.data,
    },
    null,
    2
  );

  return new NextResponse(body, {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="beam-export-${exportedAt.slice(0, 10)}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
