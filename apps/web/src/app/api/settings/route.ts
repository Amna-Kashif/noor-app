import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getSessionUser } from "@/auth";
import { getDb } from "@/db";
import { HIGH_LAT_RULES, METHODS } from "@/lib/prayer";
import { preferences, prayerSettings, profiles, notificationPreferences } from "@/db/schema";

export const dynamic = "force-dynamic";

const Body = z.object({
  profile: z.object({ displayName: z.string().max(80).nullish(), country: z.string().max(2).nullish() }).partial().optional(),
  preferences: z.object({
    language: z.enum(["en", "ur", "ar", "ur-Latn"]), onboarded: z.boolean(), interests: z.array(z.string().min(1).max(30)).max(20), theme: z.enum(["light", "dark", "system"]),
    fontScale: z.number().min(0.8).max(1.6), reduceMotion: z.boolean(),
    hijriAdjustment: z.number().int().min(-2).max(2), syncEnabled: z.boolean(),
    calendarConvention: z.enum(["umalqura", "civil"]), occasionPopups: z.boolean(), occasionLeadDays: z.number().int().min(0).max(14),
  }).partial().optional(),
  prayer: z.object({
    method: z.enum(Object.keys(METHODS) as [keyof typeof METHODS]), madhab: z.enum(["shafi", "hanafi"]),
    highLatitudeRule: z.enum(HIGH_LAT_RULES), adjustments: z.record(z.string(), z.number().int().min(-30).max(30)),
  }).partial().optional(),
  notifications: z.object({
    prayer: z.boolean(), prayerLeadMinutes: z.number().int().min(0).max(120), suhoor: z.boolean(), suhoorLeadMinutes: z.number().int().min(0).max(120),
    iftar: z.boolean(), iftarLeadMinutes: z.number().int().min(0).max(120), quran: z.boolean(), worship: z.boolean(), lastTenNights: z.boolean(),
  }).partial().optional(),
});

async function load(userId: string) {
  const db = await getDb();
  const [[pr], [pf], [ps], [np]] = await Promise.all([
    db.select().from(profiles).where(eq(profiles.userId, userId)),
    db.select().from(preferences).where(eq(preferences.userId, userId)),
    db.select().from(prayerSettings).where(eq(prayerSettings.userId, userId)),
    db.select().from(notificationPreferences).where(eq(notificationPreferences.userId, userId)),
  ]);
  return { profile: pr ?? null, preferences: pf ?? null, prayer: ps ?? null, notifications: np ?? null };
}

export async function GET(req: Request) {
  const user = await getSessionUser(req.headers);
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  return NextResponse.json(await load(user.id));
}

/** PUT merges only the provided sections; each is an upsert keyed by the session's user id. */
export async function PUT(req: Request) {
  const user = await getSessionUser(req.headers);
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid_body", detail: parsed.error.issues[0]?.message }, { status: 400 });
  const db = await getDb();
  const now = new Date();
  const b = parsed.data;
  const up = async (table: typeof profiles | typeof preferences | typeof prayerSettings | typeof notificationPreferences, v: Record<string, unknown> | undefined) => {
    if (!v || Object.keys(v).length === 0) return;
    await db.insert(table).values({ userId: user.id, ...v, updatedAt: now } as never)
      .onConflictDoUpdate({ target: table.userId, set: { ...v, updatedAt: now } as never });
  };
  await up(profiles, b.profile);
  await up(preferences, b.preferences);
  await up(prayerSettings, b.prayer);
  await up(notificationPreferences, b.notifications);
  return NextResponse.json(await load(user.id));
}
