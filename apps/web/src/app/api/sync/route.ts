import { NextResponse } from "next/server";
import { getSessionUser } from "@/auth";
import { getDb } from "@/db";
import { pullChanges, pushChanges } from "@/server/sync";
import { PushBodySchema } from "@/server/sync-schemas";
import { rateLimit } from "@/server/rate-limit";

export const dynamic = "force-dynamic";

/** GET /api/sync?since=<ISO cursor>  → { cursor, changes[], hasMore } for the signed-in user only. */
export async function GET(req: Request) {
  const user = await getSessionUser(req.headers);
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (!rateLimit(`pull:${user.id}`, 120, 60_000)) return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  const since = new URL(req.url).searchParams.get("since");
  if (since && Number.isNaN(Date.parse(since))) return NextResponse.json({ error: "bad_cursor" }, { status: 400 });
  return NextResponse.json(await pullChanges(await getDb(), user.id, since));
}

/** POST /api/sync { changes: [...] } → per-change outcomes. Batches are idempotent. */
export async function POST(req: Request) {
  const user = await getSessionUser(req.headers);
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (!rateLimit(`push:${user.id}`, 60, 60_000)) return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  const body = PushBodySchema.safeParse(await req.json().catch(() => null));
  if (!body.success) return NextResponse.json({ error: "invalid_body", detail: body.error.issues[0]?.message }, { status: 400 });
  const results = await pushChanges(await getDb(), user.id, body.data.changes);
  return NextResponse.json({ results });
}
