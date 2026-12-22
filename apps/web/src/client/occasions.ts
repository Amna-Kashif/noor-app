"use client";
import { useMemo } from "react";
import { rowsOf, upsert, useRows, type Row } from "./store";
import { useSettings } from "./settings";
import { useMounted, useNow, usePrayerConfig } from "./hooks";
import { prayerTimesFor } from "@/lib/prayer";
import { islamicNow, type CalOpts, type IslamicNow } from "@/lib/hijri-engine";
import { upcomingOccasions, type PersonalState, type Upcoming } from "@/content/occasions-resolve";

export interface ChecklistItem { id: string; text: string; done: boolean }
export interface PlanRow extends Row {
  occasionKey: string; hijriYear: number; viewedAt?: string | null; dismissedAt?: string | null;
  saved?: boolean; remind?: boolean; checklist?: ChecklistItem[]; note?: string | null;
}
export const planKey = (occasionKey: string, hijriYear: number) => `${occasionKey}:${hijriYear}`;

export interface CalendarState {
  ready: boolean;
  nowDate: Date;
  now: IslamicNow;
  opts: CalOpts;
  tz: string;
  upcoming: Upcoming[];
  /** false when no location is set, so the day boundary is the 18:00 fallback. */
  sunsetKnown: boolean;
  maghrib: Date | null;
}

const deviceTz = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { return "UTC"; } };

/** Today's Islamic date (sunset-aware, with the user's convention + offset) and the occasions that follow from it. */
export function useCalendarState(): CalendarState {
  const nowDate = useNow(30_000);
  const mounted = useMounted() && nowDate.getTime() > 0;
  const s = useSettings();
  const cfg = usePrayerConfig();
  const tz = s.location?.timezone || deviceTz();
  const minute = Math.floor(nowDate.getTime() / 60_000);
  return useMemo(() => {
    const opts: CalOpts = { adjust: s.hijriAdjustment ?? 0, convention: s.calendarConvention ?? "umalqura" };
    const t = cfg && mounted ? prayerTimesFor(nowDate, cfg) : null;
    const now = islamicNow(mounted ? nowDate : new Date(0), { ...opts, tz, maghrib: t?.maghrib ?? null, fajr: t?.fajr ?? null });
    return { ready: mounted, nowDate, now, opts, tz, upcoming: mounted ? upcomingOccasions(now, opts) : [], sunsetKnown: !!t, maghrib: t?.maghrib ?? null };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [minute, mounted, cfg, tz, s.hijriAdjustment, s.calendarConvention]);
}

/** The user's personal rows, keyed "<occasion>:<hijriYear>". */
export function usePlans(): Map<string, PlanRow> {
  const rows = useRows<PlanRow>("occasionPlans");
  return useMemo(() => new Map(rows.map((r) => [planKey(r.occasionKey, r.hijriYear), r])), [rows]);
}

export const personalOf = (plans: Map<string, PlanRow>) => (key: string): PersonalState | undefined => plans.get(key);

/** Creates or updates the user's row for one occasion in one Hijri year. */
export function patchPlan(occasionKey: string, hijriYear: number, patch: Partial<Omit<PlanRow, "id" | "occasionKey" | "hijriYear">>): PlanRow {
  const ex = (rowsOf("occasionPlans") as PlanRow[]).find((r) => r.occasionKey === occasionKey && r.hijriYear === hijriYear);
  const base: Partial<PlanRow> = ex ?? { saved: false, remind: false, checklist: [] };
  const data: Record<string, unknown> = {
    occasionKey, hijriYear, saved: !!base.saved, remind: !!base.remind, checklist: base.checklist ?? [],
    viewedAt: base.viewedAt ?? null, dismissedAt: base.dismissedAt ?? null, note: base.note ?? null, ...patch,
  };
  return upsert("occasionPlans", data, ex?.id) as PlanRow;
}

export const markViewed = (u: Upcoming) => patchPlan(u.occasion.id, u.occ.hYear, { viewedAt: new Date().toISOString() });
export const markDismissed = (u: Upcoming) => patchPlan(u.occasion.id, u.occ.hYear, { dismissedAt: new Date().toISOString() });

/** Clears popup state so dismissed or viewed occasion cards can appear again (keeps goals, notes and reminders). */
export function resetPopupState() {
  for (const r of rowsOf("occasionPlans") as PlanRow[]) if (r.viewedAt || r.dismissedAt) patchPlan(r.occasionKey, r.hijriYear, { viewedAt: null, dismissedAt: null });
}
