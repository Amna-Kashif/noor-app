import { describe, it, expect } from "vitest";
import { PROPHETS } from "./prophets";
import { UR_STORIES } from "./prophets-ur";
import {
  PROPHET_NAMES, PROPHET_QUIZ, UR_NAMES, UNNAMED_MESSENGERS_REF, matchesProphet, nextUnlearned, prophetOfDay, quizForDay, refLabel,
} from "./prophet-names";

// Ayah count of each surah (same table as prophets.test.ts, from the alquran.cloud surah index).
const AYAHS = [7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6];
// Arabic script incl. presentation forms (e.g. the ﷺ ligature).
const AR = /[؀-ۿݐ-ݿﭐ-﷿ﹰ-﻿]/;

const validRef = (s: number, a: number, b = a) => s >= 1 && s <= 114 && a >= 1 && b >= a && b <= AYAHS[s - 1];
/** "Quran 20:29–30; 17:55" → [[20,29,30],[17,55,55]] */
const parseSource = (src: string) => src.replace(/^Quran\s+/, "").split(/;\s*/).map((p) => {
  const m = /^(\d+):(\d+)(?:[–-](\d+))?$/.exec(p.trim());
  return m ? [Number(m[1]), Number(m[2]), Number(m[3] ?? m[2])] : null;
});

describe("prophet names list", () => {
  it("matches the existing prophets data (ids, order, count, Arabic names, story links)", () => {
    expect(PROPHET_NAMES.map((p) => p.id)).toEqual(PROPHETS.map((p) => p.id));
    expect(PROPHET_NAMES).toHaveLength(25);
    PROPHET_NAMES.forEach((n, i) => {
      const p = PROPHETS[i];
      expect(n.order).toBe(i + 1);
      expect(n.en).toBe(p.name);
      expect(n.arabic).toBe(p.arabic);
      expect(n.storyId).toBe(p.id);
      expect(n.lessons.en).toEqual(p.morals);
      expect(n.lessons["ur-Latn"]).toEqual(UR_STORIES[p.id].morals);
      expect(n.refs.map((r) => [r.surah, r.from, r.to])).toEqual(p.readings.map((r) => [r.surah, r.from, r.to]));
      expect(n.meaningAttested).toBe(false);
    });
  });
  it("has a Roman Urdu name for every prophet, with no Arabic script", () => {
    expect(Object.keys(UR_NAMES).sort()).toEqual(PROPHETS.map((p) => p.id).sort());
    for (const n of PROPHET_NAMES) {
      expect(n.urLatn.trim().length, n.id).toBeGreaterThan(1);
      expect(AR.test(n.urLatn), n.id).toBe(false);
      expect(AR.test(n.arabic), n.id).toBe(true);
    }
  });
  it("all references point at real ayah ranges", () => {
    for (const n of PROPHET_NAMES) for (const r of n.refs) expect(validRef(r.surah, r.from, r.to), `${n.id} ${refLabel(r)}`).toBe(true);
    expect(validRef(UNNAMED_MESSENGERS_REF.surah, UNNAMED_MESSENGERS_REF.from)).toBe(true);
  });
  it("search works in English, Roman Urdu and Arabic, ignoring apostrophes and hamza forms", () => {
    const find = (q: string) => PROPHET_NAMES.filter((p) => matchesProphet(p, q)).map((p) => p.id);
    expect(find("noah")).toEqual(["nuh"]);
    expect(find("Nooh")).toEqual(["nuh"]);
    expect(find("yaqub")).toContain("yaqub");
    expect(find("Yaqoob")).toEqual(["yaqub"]);
    expect(find("ابراهيم")).toEqual(["ibrahim"]);
    expect(find("موسى")).toEqual(["musa"]);
    expect(find("")).toHaveLength(25);
    expect(find("zzz")).toEqual([]);
  });
  it("picks a deterministic prophet of the day and the next unlearned one", () => {
    expect(prophetOfDay("2026-12-06").id).toBe(prophetOfDay("2026-12-06").id);
    const days = new Set(Array.from({ length: 25 }, (_, i) => prophetOfDay(new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10)).id));
    expect(days.size).toBe(25);
    expect(nextUnlearned(new Set())?.id).toBe("adam");
    expect(nextUnlearned(new Set(["adam", "idris"]))?.id).toBe("nuh");
    expect(nextUnlearned(new Set(PROPHET_NAMES.map((p) => p.id)))).toBeUndefined();
  });
});

describe("prophet quiz", () => {
  it("has at least 25 well-formed questions with unique ids", () => {
    expect(PROPHET_QUIZ.length).toBeGreaterThanOrEqual(25);
    expect(new Set(PROPHET_QUIZ.map((q) => q.id)).size).toBe(PROPHET_QUIZ.length);
  });
  it("answers are in range and both languages have the same number of options", () => {
    for (const q of PROPHET_QUIZ) {
      const ur = q.options["ur-Latn"]!;
      expect(ur, q.id).toBeTruthy();
      expect(ur.length, q.id).toBe(q.options.en.length);
      expect(q.options.en.length, q.id).toBeGreaterThanOrEqual(3);
      expect(q.answer, q.id).toBeGreaterThanOrEqual(0);
      expect(q.answer, q.id).toBeLessThan(q.options.en.length);
      expect(new Set(q.options.en).size, q.id).toBe(q.options.en.length);
      expect(q.q["ur-Latn"], q.id).toBeTruthy();
      expect(q.explanation["ur-Latn"], q.id).toBeTruthy();
      expect(q.explanation.en.length, q.id).toBeGreaterThan(10);
      for (const s of [q.q["ur-Latn"]!, q.explanation["ur-Latn"]!, ...ur]) expect(AR.test(s), q.id).toBe(false);
    }
  });
  it("each question links to a real prophet and, where the answer is a name, the answer is that prophet", () => {
    const ids = new Set(PROPHET_NAMES.map((p) => p.id));
    const names = new Set(PROPHET_NAMES.map((p) => p.en));
    for (const q of PROPHET_QUIZ) {
      expect(ids.has(q.prophetId), q.id).toBe(true);
      const ans = q.options.en[q.answer];
      if (names.has(ans)) expect(ans, q.id).toBe(PROPHET_NAMES.find((p) => p.id === q.prophetId)!.en);
    }
  });
  it("every source cites a real ayah", () => {
    for (const q of PROPHET_QUIZ) {
      expect(q.source, q.id).toMatch(/^Quran /);
      for (const r of parseSource(q.source)) {
        expect(r, `${q.id} ${q.source}`).not.toBeNull();
        expect(validRef(r![0], r![1], r![2]), `${q.id} ${q.source}`).toBe(true);
      }
    }
  });
  it("today's quiz is 10 distinct questions, stable for the same day", () => {
    const a = quizForDay("2026-12-06"), b = quizForDay("2026-12-06");
    expect(a).toHaveLength(10);
    expect(a.map((q) => q.id)).toEqual(b.map((q) => q.id));
    expect(new Set(a.map((q) => q.id)).size).toBe(10);
  });
});
