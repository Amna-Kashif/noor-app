"use client";
import { useMemo } from "react";
import { dayKey } from "@/client/hooks";
import { remove, rowsOf, upsert, useRows, type Row } from "@/client/store";
import { MEMORISED_BOX, isDue, nextReview, addDays } from "@/lib/srs";

/** What a learning row can be about. Keys: tafseer "2:255-257" (passage), name "12", prophet "nuh", dua "2:201", ayah "1:1-7". */
export type LearnKind = "tafseer" | "name" | "prophet" | "dua" | "ayah" | "hadith" | "story";
export interface LearnRow extends Row { kind: LearnKind; itemKey: string; status: "learning" | "learned"; box: number; dueDate?: string | null; learnedAt?: string | null; lastReviewedAt?: string | null; correct: number; wrong: number }

const find = (kind: LearnKind, key: string) => (rowsOf("learningItems") as LearnRow[]).find((r) => r.kind === kind && r.itemKey === key);
const base = (kind: LearnKind, key: string, ex?: LearnRow) => ({ kind, itemKey: key, status: ex?.status ?? "learning", box: ex?.box ?? 0, dueDate: ex?.dueDate ?? null, learnedAt: ex?.learnedAt ?? null, lastReviewedAt: ex?.lastReviewedAt ?? null, correct: ex?.correct ?? 0, wrong: ex?.wrong ?? 0 });

/** Note that the user opened/started an item (used for "continue where you stopped"). Does not downgrade a learned item. */
export function touch(kind: LearnKind, key: string) {
  const ex = find(kind, key);
  upsert("learningItems", { ...base(kind, key, ex) }, ex?.id);
}

/** Mark learned and schedule its first revision for tomorrow; clearing it returns the item to "learning". */
export function setLearned(kind: LearnKind, key: string, learned: boolean) {
  const ex = find(kind, key);
  const today = dayKey(new Date());
  if (learned) upsert("learningItems", { ...base(kind, key, ex), status: "learned", learnedAt: new Date().toISOString(), box: Math.max(ex?.box ?? 0, 1), dueDate: ex?.dueDate ?? addDays(today, 1) }, ex?.id);
  else upsert("learningItems", { ...base(kind, key, ex), status: "learning", learnedAt: null }, ex?.id);
}

/** Record a flashcard/quiz answer and reschedule with spaced repetition. */
export function recordReview(kind: LearnKind, key: string, correct: boolean) {
  const ex = find(kind, key);
  const today = dayKey(new Date());
  const r = nextReview(ex?.box ?? 0, correct, today);
  upsert("learningItems", { ...base(kind, key, ex), ...r, lastReviewedAt: new Date().toISOString(), correct: (ex?.correct ?? 0) + (correct ? 1 : 0), wrong: (ex?.wrong ?? 0) + (correct ? 0 : 1) }, ex?.id);
}

export function forget(kind: LearnKind, key: string) { const ex = find(kind, key); if (ex) remove("learningItems", ex.id); }

export function useLearning(kind?: LearnKind) {
  const all = useRows<LearnRow>("learningItems");
  return useMemo(() => {
    const items = kind ? all.filter((r) => r.kind === kind) : all;
    const byKey = new Map(items.map((r) => [`${r.kind}:${r.itemKey}`, r]));
    const get = (k: LearnKind, key: string) => byKey.get(`${k}:${key}`);
    const today = dayKey(new Date());
    return {
      items, get,
      learned: items.filter((r) => r.status === "learned"),
      memorised: items.filter((r) => r.box >= MEMORISED_BOX),
      due: items.filter((r) => r.status === "learned" && isDue(r.dueDate, today)),
      lastOpened: [...items].sort((a, b) => (b.updatedAt ?? "").localeCompare(a.updatedAt ?? ""))[0] as LearnRow | undefined,
    };
  }, [all, kind]);
}
