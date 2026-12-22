import { buildAsmaQuiz, asmaQuizQ } from "./asma";
import { MONTH_QUIZ } from "./months";
import { LESSONS } from "./lessons";
import { PROPHET_QUIZ } from "./prophet-names";
import type { QuizQ } from "./quiz-types";
import { shuffle } from "@/lib/srs";

export type QuizCategory = "names" | "prophets" | "calendar" | "tafseer" | "daily";
/** A question plus (optionally) the learning item a right/wrong answer should reschedule for revision. */
export interface BankItem { q: QuizQ; review?: { kind: "name" | "prophet"; key: string } }

const tafseerQs = (): QuizQ[] => LESSONS.flatMap((l) => (l.quiz ? [l.quiz] : []));

export function bankFor(cat: Exclude<QuizCategory, "daily">, seed: number, count = 10): BankItem[] {
  switch (cat) {
    case "names": return buildAsmaQuiz(seed, count).map((it) => ({ q: asmaQuizQ(it), review: { kind: "name" as const, key: String(it.n) } }));
    case "prophets": return shuffle(PROPHET_QUIZ, seed).slice(0, count).map((p) => ({ q: p, review: { kind: "prophet" as const, key: p.prophetId } }));
    case "calendar": return shuffle(MONTH_QUIZ, seed).slice(0, count).map((q) => ({ q }));
    case "tafseer": return shuffle(tafseerQs(), seed).slice(0, count).map((q) => ({ q }));
  }
}

/** Daily challenge: a day-seeded mix from every bank (same for everyone on a date). */
export function dailyChallenge(seed: number, count = 10): BankItem[] {
  const cats = (["names", "prophets", "calendar", "tafseer"] as const).map((c) => bankFor(c, seed, count));
  const mixed: BankItem[] = [];
  for (let i = 0; mixed.length < count && i < count; i++) for (const b of cats) if (b[i] && mixed.length < count) mixed.push(b[i]);
  return shuffle(mixed, seed ^ 0x9e3779b9);
}

export const bankSize = (cat: Exclude<QuizCategory, "daily">) => (cat === "names" ? 99 : cat === "prophets" ? PROPHET_QUIZ.length : cat === "calendar" ? MONTH_QUIZ.length : tafseerQs().length);
