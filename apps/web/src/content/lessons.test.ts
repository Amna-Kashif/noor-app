import { describe, it, expect } from "vitest";
import { LESSONS, lessonFor } from "./lessons";

// Ayah count of each surah (from the alquran.cloud surah index).
const AYAHS = [7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6];
const AR = /[؀-ۿ]/;
const UR = "ur-Latn" as const;

const validRange = (r: { surah: number; from: number; to: number }) =>
  r.surah >= 1 && r.surah <= 114 && r.from >= 1 && r.to >= r.from && r.to <= AYAHS[r.surah - 1];

describe("editorial lessons", () => {
  it("has a solid set of lessons with unique ids in '<surah>-<from>' form", () => {
    expect(LESSONS.length).toBeGreaterThanOrEqual(35);
    expect(new Set(LESSONS.map((l) => l.id)).size).toBe(LESSONS.length);
    for (const l of LESSONS) expect(l.id).toBe(`${l.surah}-${l.from}`);
  });

  it("every range (and related range) is a real ayah range", () => {
    expect(AYAHS).toHaveLength(114);
    for (const l of LESSONS) {
      expect(validRange(l), l.id).toBe(true);
      for (const r of l.related ?? []) expect(validRange(r), `${l.id} related ${r.surah}:${r.from}`).toBe(true);
    }
  });

  it("ranges do not overlap within a surah", () => {
    for (const a of LESSONS) for (const b of LESSONS) {
      if (a === b || a.surah !== b.surah) continue;
      expect(a.from <= b.to && a.to >= b.from, `${a.id} overlaps ${b.id}`).toBe(false);
    }
  });

  it("every lesson is complete in English and Roman Urdu", () => {
    for (const l of LESSONS) {
      for (const s of [l.why.en, l.why[UR], l.reflect.en, l.reflect[UR]]) expect((s ?? "").trim().length, l.id).toBeGreaterThan(10);
      expect(l.learn.en.length, `${l.id} learn`).toBeGreaterThanOrEqual(2);
      expect(l.learn.en.length, `${l.id} learn`).toBeLessThanOrEqual(4);
      expect(l.apply.en.length, `${l.id} apply`).toBeGreaterThanOrEqual(2);
      expect(l.apply.en.length, `${l.id} apply`).toBeLessThanOrEqual(3);
      expect(l.learn[UR]?.length, `${l.id} learn ur`).toBe(l.learn.en.length);
      expect(l.apply[UR]?.length, `${l.id} apply ur`).toBe(l.apply.en.length);
      for (const s of [...l.learn.en, ...(l.learn[UR] ?? []), ...l.apply.en, ...(l.apply[UR] ?? [])]) expect(s.trim().length, l.id).toBeGreaterThan(5);
      expect(l.topics.length, l.id).toBeGreaterThan(0);
      for (const tp of l.topics) expect(tp, l.id).toMatch(/^[a-z][a-z-]*$/);
      if (l.keywords) { expect(l.keywords.en.length, l.id).toBeGreaterThan(0); expect(l.keywords[UR]?.length ?? 0, l.id).toBeGreaterThan(0); }
    }
  });

  it("contains no Arabic script anywhere (Arabic only ever comes from the Quran source)", () => {
    for (const l of LESSONS) expect(AR.test(JSON.stringify(l)), l.id).toBe(false);
  });

  it("quizzes are well formed and consistent across languages", () => {
    const ids = new Set<string>();
    for (const l of LESSONS) {
      const q = l.quiz;
      if (!q) continue;
      expect(ids.has(q.id), q.id).toBe(false); ids.add(q.id);
      const n = q.options.en.length;
      expect(n, q.id).toBeGreaterThanOrEqual(3);
      expect(n, q.id).toBeLessThanOrEqual(4);
      expect(q.options[UR]?.length, q.id).toBe(n);
      expect(q.answer, q.id).toBeGreaterThanOrEqual(0);
      expect(q.answer, q.id).toBeLessThan(n);
      for (const s of [q.q.en, q.q[UR], q.explanation.en, q.explanation[UR]]) expect((s ?? "").trim().length, q.id).toBeGreaterThan(5);
      const m = /^Quran (\d+):(\d+)(?:–(\d+))?$/.exec(q.source);
      expect(m, `${q.id} source "${q.source}"`).toBeTruthy();
      const [s, a, b] = [Number(m![1]), Number(m![2]), Number(m![3] ?? m![2])];
      expect(s, q.id).toBe(l.surah);
      expect(a >= l.from && b <= l.to && b >= a, `${q.id} source inside lesson range`).toBe(true);
    }
    expect(ids.size).toBeGreaterThanOrEqual(20);
  });

  it("lessonFor finds a lesson by overlapping range", () => {
    expect(lessonFor(2, 255, 255)?.id).toBe("2-255");
    expect(lessonFor(17, 24, 30)?.id).toBe("17-23");
    expect(lessonFor(1, 1, 1)?.id).toBe("1-1");
    expect(lessonFor(2, 1, 5)).toBeUndefined();
  });
});
