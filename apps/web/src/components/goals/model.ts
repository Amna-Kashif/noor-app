/**
 * Pure helpers for the "My Journey" habit tracker (no React, no storage — unit-tested in model.test.ts).
 * All the period maths lives in src/lib/habits.ts; this file only shapes rows for the UI.
 */
import { addDays, dayRing, periodEnd, progress, weekStart, type Frequency, type GoalLike, type LogLike } from "@/lib/habits";

export interface GoalRow extends GoalLike {
  presetKey?: string | null; title: string; frequency: Frequency; target: number; unit: string;
  reminderTime?: string | null; active: boolean; position: number;
}
export interface LogRow extends LogLike { id: string; note?: string | null }
export type JournalKind = "gratitude" | "reflection" | "dua";
export const JOURNAL_KINDS: JournalKind[] = ["gratitude", "reflection", "dua"];

const FREQS: Frequency[] = ["daily", "weekly", "monthly"];
const num = (v: unknown, d: number) => (typeof v === "number" && Number.isFinite(v) ? v : d);

/** Coerce a raw synced row into a safe GoalRow (defensive: synced data may be partial). */
export function toGoal(r: Record<string, unknown> & { id: string }): GoalRow {
  const f = FREQS.includes(r.frequency as Frequency) ? (r.frequency as Frequency) : "daily";
  return {
    id: r.id, presetKey: (r.presetKey as string | null | undefined) ?? null, title: String(r.title ?? ""), frequency: f,
    target: Math.max(1, Math.round(num(r.target, 1))), unit: String(r.unit || "times"),
    reminderTime: (r.reminderTime as string | null | undefined) ?? null, active: r.active !== false, position: num(r.position, 0),
  };
}
export function toLog(r: Record<string, unknown> & { id: string }): LogRow {
  return { id: r.id, goalId: String(r.goalId ?? ""), day: String(r.day ?? ""), count: Math.max(0, num(r.count, 0)), note: (r.note as string | null | undefined) ?? null };
}

/** Stable order: position, then title. */
export const sortGoals = <T extends { position: number; title: string }>(gs: T[]) => [...gs].sort((a, b) => a.position - b.position || a.title.localeCompare(b.title));

/** The single log row for a goal on a day (one row per goal+day; if duplicates slipped in, the larger count wins). */
export function logFor(logs: LogRow[], goalId: string, day: string): LogRow | undefined {
  let best: LogRow | undefined;
  for (const l of logs) if (l.goalId === goalId && l.day === day && (!best || l.count > best.count)) best = l;
  return best;
}

/**
 * Reorder: move goal `id` one step up (-1) or down (+1) in display order.
 * Returns the positions that changed as [id, newPosition][] (positions are normalised to 0..n-1).
 */
export function movePositions(goals: { id: string; position: number; title: string }[], id: string, dir: -1 | 1): [string, number][] {
  const order = sortGoals(goals);
  const i = order.findIndex((g) => g.id === id), j = i + dir;
  if (i < 0 || j < 0 || j >= order.length) return [];
  [order[i], order[j]] = [order[j], order[i]];
  const out: [string, number][] = [];
  order.forEach((g, k) => { if (g.position !== k) out.push([g.id, k]); });
  return out;
}
export const nextPosition = (goals: { position: number }[]) => (goals.length ? Math.max(...goals.map((g) => g.position)) + 1 : 0);

/** Grace days (forgiven missed periods per 7) — stored as a small string in localStorage. */
export const GRACE_KEY = "noor.goals.grace";
export type Grace = 0 | 1 | 2;
export function parseGrace(v: string | null | undefined): Grace { return v === "0" ? 0 : v === "2" ? 2 : 1; }

/** Monday-first month grid for a "YYYY-MM" month: weeks × 7 cells, `null` outside the month. */
export function monthGrid(month: string): (string | null)[][] {
  const first = month + "-01";
  const last = periodEnd("monthly", first);
  const lead = Math.round((Date.parse(first) - Date.parse(weekStart(first))) / 86_400_000);
  const cells: (string | null)[] = Array.from({ length: lead }, () => null);
  for (let d = first; d <= last; d = addDays(d, 1)) cells.push(d);
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
}
export function shiftMonth(month: string, n: number) {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + n, 1));
  return d.toISOString().slice(0, 7);
}

/** Completion ratio for a calendar day = share of active daily goals met (null when there are no daily goals). */
export function dayRatio(goals: GoalLike[], logs: LogLike[], day: string): number | null {
  const r = dayRing(goals, logs, day);
  return r.total ? r.pct : null;
}

/** Days from a to b inclusive (a <= b), as keys. */
function days(a: string, b: string) { const out: string[] = []; for (let d = a; d <= b; d = addDays(d, 1)) out.push(d); return out; }

/**
 * One week's completion across active goals, for the 12-week history:
 * each daily goal contributes one unit per day of the week up to `today`; each weekly goal one unit; monthly goals are skipped.
 * Returns null when nothing could be measured (e.g. a future week or no goals).
 */
export function weekRatio(goals: GoalLike[], logs: LogLike[], weekStartKey: string, today: string): number | null {
  const end = addDays(weekStartKey, 6);
  if (weekStartKey > today) return null;
  const ds = days(weekStartKey, end < today ? end : today);
  let units = 0, met = 0;
  for (const g of goals) {
    if (g.active === false) continue;
    if (g.frequency === "daily") for (const d of ds) { units++; if (progress(g, logs, d).met) met++; }
    else if (g.frequency === "weekly") { units++; if (progress(g, logs, weekStartKey).met) met++; }
  }
  return units ? met / units : null;
}
/** The last `n` week starts ending with the current week (oldest first). */
export const lastWeeks = (today: string, n = 12) => Array.from({ length: n }, (_, i) => addDays(weekStart(today), -7 * (n - 1 - i)));

/**
 * Per-goal overview for the current week or month.
 * - same-or-longer period goals (weekly in week scope, monthly in either): `progress()` done/target for that period
 * - shorter period goals: how many of its periods in the scope were met (e.g. "4 of 7 days")
 */
export function scopeSummary(goal: GoalLike, logs: LogLike[], today: string, scope: "week" | "month"): { met: number; total: number; unit: "count" | "days" | "weeks" } {
  const start = scope === "week" ? weekStart(today) : today.slice(0, 7) + "-01";
  const end = scope === "week" ? addDays(start, 6) : periodEnd("monthly", today);
  if (goal.frequency === "daily") {
    const ds = days(start, end);
    return { met: ds.filter((d) => d <= today && progress(goal, logs, d).met).length, total: ds.length, unit: "days" };
  }
  if (goal.frequency === "weekly" && scope === "month") {
    // weeks that start inside this month
    const ws: string[] = [];
    for (let d = start; d <= end; d = addDays(d, 1)) if (weekStart(d) === d) ws.push(d);
    return { met: ws.filter((w) => w <= today && progress(goal, logs, w).met).length, total: ws.length, unit: "weeks" };
  }
  const p = progress(goal, logs, today);
  return { met: Math.min(p.done, p.target), total: p.target, unit: "count" };
}

/** Rotating editorial prompt index for a day (deterministic, so it doesn't change on re-render). */
export function promptIndex(day: string, count: number) {
  const n = Math.floor(Date.parse(day + "T00:00:00Z") / 86_400_000);
  return ((n % count) + count) % count;
}

/** Valid "HH:MM" 24h time or empty. */
export const isHHMM = (v: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(v);

export interface GoalDraft { title: string; frequency: Frequency; target: string; unit: string; reminderTime: string }
export type DraftErrors = Partial<Record<"title" | "target" | "unit" | "reminderTime", "required" | "tooLong" | "range" | "time">>;
/** Validate a custom-goal form against the sync schema limits (title 1–160, target 1–10000, unit 1–32, HH:MM). */
export function validateDraft(d: GoalDraft, titleRequired = true): DraftErrors {
  const e: DraftErrors = {};
  const title = d.title.trim(), unit = d.unit.trim(), target = Number(d.target);
  if (titleRequired && !title) e.title = "required"; else if (title.length > 160) e.title = "tooLong";
  if (!Number.isInteger(target) || target < 1 || target > 10_000) e.target = "range";
  if (!unit) e.unit = "required"; else if (unit.length > 32) e.unit = "tooLong";
  if (d.reminderTime && !isHHMM(d.reminderTime)) e.reminderTime = "time";
  return e;
}
