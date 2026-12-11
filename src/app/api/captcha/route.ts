import { NextResponse, type NextRequest } from "next/server";
import { ringChallenge, sumChallenge } from "@/lib/captcha";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** A fresh challenge. `?kind=sum` gives the question in words instead. */
export function GET(req: NextRequest) {
  const kind = new URL(req.url).searchParams.get("kind");
  const challenge = kind === "sum" ? sumChallenge() : ringChallenge();
  return NextResponse.json(challenge, {
    headers: { "Cache-Control": "no-store" },
  });
}
