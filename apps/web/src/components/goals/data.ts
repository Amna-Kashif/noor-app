"use client";
import { useMemo, useSyncExternalStore } from "react";
import { remove, rowsOf, upsert, useRows } from "@/client/store";
import { HABIT_PRESETS, presetByKey, type HabitPreset } from "@/content/habit-presets";
import type { TKey, Vars } from "@/i18n";
import { GRACE_KEY, JOURNAL_KINDS, logFor, nextPosition, parseGrace, sortGoals, toGoal, toLog, type Grace, type GoalRow, type JournalKind, type LogRow } from "./model";

type T = (key: TKey, vars?: Vars) => string;

/* ───────── reads ───────── */
export function useGoals(): GoalRow[] {
  const rows = useRows("habitGoals");
  return useMemo(() => sortGoals(rows.map((r) => toGoal(r))), [rows]);
}
export function useLogs(): LogRow[] {
  const rows = useRows("habitLogs");
  return useMemo(() => rows.map((r) => toLog(r)), [rows]);
}
export interface JournalRow { id: string; day: string; kind: JournalKind; body: string; updatedAt?: string }
export function useJournal(): JournalRow[] {
  const rows = useRows("journalEntries");
  return useMemo(() => rows
    .filter((r) => JOURNAL_KINDS.includes(r.kind as JournalKind) && typeof r.body === "string")
    .map((r) => ({ id: r.id, day: String(r.day ?? ""), kind: r.kind as JournalKind, body: r.body as string, updatedAt: r.updatedAt }))
    .sort((a, b) => (b.day + (b.updatedAt ?? "")).localeCompare(a.day + (a.updatedAt ?? ""))), [rows]);
}

/* ───────── display helpers ───────── */
/** Preset goals show their title in the current language (live); custom goals show what the user typed. */
export function goalTitle(t: T, g: { presetKey?: string | null; title: string }) {
  const p = presetByKey(g.presetKey);
  return p ? t(p.titleKey) : g.title;
}
export function unitLabel(t: T, unit: string) {
  return unit === "times" ? t("goals.unit_times") : unit === "prayers" ? t("goals.unit_prayers") : unit;
}
export const goalHref = (g: { presetKey?: string | null }) => presetByKey(g.presetKey)?.href ?? null;

/* ───────── writes ───────── */
/** Set the count for goal+day, reusing the existing row (one row per goal+day). */
export function setCount(goalId: string, day: string, count: number) {
  const existing = logFor(rowsOf("habitLogs").map((r) => toLog(r)), goalId, day);
  upsert("habitLogs", { goalId, day, count: Math.max(0, Math.min(100_000, Math.round(count))) }, existing?.id);
}
export function setNote(goalId: string, day: string, note: string) {
  const existing = logFor(rowsOf("habitLogs").map((r) => toLog(r)), goalId, day);
  const v = note.trim().slice(0, 2000);
  if (!existing && !v) return;
  upsert("habitLogs", existing ? { note: v || null } : { goalId, day, count: 0, note: v }, existing?.id);
}

export function addPreset(t: T, p: HabitPreset, goals: GoalRow[], pos = nextPosition(goals)) {
  if (goals.some((g) => g.presetKey === p.key)) return;
  upsert("habitGoals", { presetKey: p.key, title: t(p.titleKey).slice(0, 160), frequency: p.frequency, target: p.target, unit: p.unit, reminderTime: null, active: true, position: pos });
}
export function addRecommended(t: T, goals: GoalRow[]) {
  let pos = nextPosition(goals);
  for (const p of HABIT_PRESETS) if (p.recommended && !goals.some((g) => g.presetKey === p.key)) addPreset(t, p, goals, pos++);
}
export function saveGoal(data: { title?: string; frequency: string; target: number; unit: string; reminderTime: string | null }, goals: GoalRow[], id?: string) {
  if (id) upsert("habitGoals", data, id);
  else upsert("habitGoals", { ...data, presetKey: null, active: true, position: nextPosition(goals) });
}
export const setActive = (id: string, active: boolean) => upsert("habitGoals", { active }, id);
export const setPosition = (id: string, position: number) => upsert("habitGoals", { position }, id);

export function clearLogs(goalId: string) {
  for (const r of rowsOf("habitLogs")) if (r.goalId === goalId) remove("habitLogs", r.id);
}
export function deleteGoal(goalId: string) { clearLogs(goalId); remove("habitGoals", goalId); }

export function addJournal(day: string, kind: JournalKind, body: string) { upsert("journalEntries", { day, kind, body }); }
export const deleteJournal = (id: string) => remove("journalEntries", id);

/* ───────── grace setting (localStorage "noor.goals.grace") ───────── */
const graceListeners = new Set<() => void>();
function readGrace(): Grace { try { return parseGrace(localStorage.getItem(GRACE_KEY)); } catch { return 1; } }
function subscribeGrace(l: () => void) {
  graceListeners.add(l);
  const onStorage = (e: StorageEvent) => { if (e.key === GRACE_KEY) l(); };
  window.addEventListener("storage", onStorage);
  return () => { graceListeners.delete(l); window.removeEventListener("storage", onStorage); };
}
export function useGrace(): Grace { return useSyncExternalStore(subscribeGrace, readGrace, () => 1 as Grace); }
export function setGrace(g: Grace) {
  try { localStorage.setItem(GRACE_KEY, String(g)); } catch { /* storage unavailable: setting stays default */ }
  graceListeners.forEach((l) => l());
}
