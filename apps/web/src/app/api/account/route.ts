import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getAuth, getSessionUser } from "@/auth";
import { getDb } from "@/db";
import { user as userTable, profiles, preferences, prayerSettings, notificationPreferences } from "@/db/schema";
import { exportUserData } from "@/server/sync";

export const dynamic = "force-dynamic";

/** GET → full JSON export of the caller's data (privacy / portability). */
export async function GET(req: Request) {
  const u = await getSessionUser(req.headers);
  if (!u) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const db = await getDb();
  const [[profile], [prefs], [prayer], [notif]] = await Promise.all([
    db.select().from(profiles).where(eq(profiles.userId, u.id)),
    db.select().from(preferences).where(eq(preferences.userId, u.id)),
    db.select().from(prayerSettings).where(eq(prayerSettings.userId, u.id)),
    db.select().from(notificationPreferences).where(eq(notificationPreferences.userId, u.id)),
  ]);
  const body = {
    exportedAt: new Date().toISOString(),
    account: { id: u.id, name: u.name, email: u.email },
    profile: profile ?? null, preferences: prefs ?? null, prayerSettings: prayer ?? null, notificationPreferences: notif ?? null,
    data: await exportUserData(db, u.id),
  };
  return new NextResponse(JSON.stringify(body, null, 2), {
    headers: { "Content-Type": "application/json", "Content-Disposition": 'attachment; filename="noor-export.json"' },
  });
}

/**
 * DELETE { confirm: "DELETE" } permanently deletes the account. Foreign keys
 * cascade to sessions, accounts and every user-owned row. Requires the typed
 * confirmation so it can't be triggered by a stray request.
 */
export async function DELETE(req: Request) {
  const u = await getSessionUser(req.headers);
  if (!u) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = z.object({ confirm: z.literal("DELETE") }).safeParse(await req.json().catch(() => null));
  if (!body.success) return NextResponse.json({ error: "confirmation_required" }, { status: 400 });
  const db = await getDb();
  await db.delete(userTable).where(eq(userTable.id, u.id));
  await (await getAuth()).api.signOut({ headers: req.headers }).catch(() => undefined);
  return NextResponse.json({ ok: true });
}
