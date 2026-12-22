/**
 * Leitner-style spaced repetition (pure, testable).
 * Box 0 = new/forgotten, box 5 = well known. A correct answer moves an item up a box and schedules the next
 * review further away; a wrong answer moves it back two boxes and brings it back tomorrow.
 */
export const BOX_MAX = 5;
/** Days until the next review after landing in a box (index = box). */
export const INTERVALS = [0, 1, 3, 7, 14, 30] as const;
/** From this box upwards an item counts as "memorised" for progress displays. */
export const MEMORISED_BOX = 3;

export const addDays = (key: string, n: number) => new Date(Date.parse(key + "T00:00:00Z") + n * 86_400_000).toISOString().slice(0, 10);

export interface Review { box: number; dueDate: string }

export function nextReview(box: number, correct: boolean, today: string): Review {
  const b = Math.max(0, Math.min(BOX_MAX, Math.floor(box)));
  if (correct) { const nb = Math.min(BOX_MAX, b + 1); return { box: nb, dueDate: addDays(today, INTERVALS[nb]) }; }
  return { box: Math.max(0, b - 2), dueDate: addDays(today, 1) };
}

/** An item is due when it has a due date on or before today (new items without a date are always due). */
export const isDue = (dueDate: string | null | undefined, today: string) => !dueDate || dueDate <= today;

/** Pick `n` wrong options for a multiple-choice question, deterministic for a given seed. */
export function distractors<T>(pool: T[], answer: T, n: number, seed: number): T[] {
  const others = pool.filter((p) => p !== answer);
  const out: T[] = [];
  let s = seed >>> 0 || 1;
  while (out.length < Math.min(n, others.length)) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const pick = others[s % others.length];
    if (!out.includes(pick)) out.push(pick);
  }
  return out;
}

/** Deterministic shuffle (so server/client renders agree and tests are stable). */
export function shuffle<T>(arr: T[], seed: number): T[] {
  const a = [...arr]; let s = seed >>> 0 || 1;
  for (let i = a.length - 1; i > 0; i--) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; const j = s % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
