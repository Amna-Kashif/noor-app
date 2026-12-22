import { describe, expect, it } from "vitest";
import { ASMA, ASMA_QUIZ, ASMA_SOURCE, asmaQuizQ, buildAsmaQuiz, daySeed, looseKey, nameOfDay, nextUnlearned, normalise, searchAsma } from "./asma";

const ARABIC_SCRIPT = /[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]/;

describe("Asma ul Husna data", () => {
  it("has 99 entries numbered 1..99, unique and contiguous", () => {
    expect(ASMA).toHaveLength(99);
    expect(ASMA.map((a) => a.n)).toEqual(Array.from({ length: 99 }, (_, i) => i + 1));
    expect(new Set(ASMA.map((a) => a.n)).size).toBe(99);
  });
  it("every entry has Arabic (in Arabic script), transliteration and English", () => {
    for (const a of ASMA) {
      expect(a.arabic.trim().length, `#${a.n}`).toBeGreaterThan(0);
      expect(ARABIC_SCRIPT.test(a.arabic), `#${a.n}`).toBe(true);
      expect(a.translit.trim().length).toBeGreaterThan(0);
      expect(a.en.trim().length).toBeGreaterThan(0);
    }
  });
  it("Roman Urdu is present and Latin-only (no Arabic script)", () => {
    for (const a of ASMA) {
      expect(a.ur.trim().length, `#${a.n}`).toBeGreaterThan(0);
      expect(ARABIC_SCRIPT.test(a.ur), `#${a.n} ${a.ur}`).toBe(false);
      expect(ARABIC_SCRIPT.test(a.translit)).toBe(false);
    }
  });
  it("carries a source and licence note", () => {
    expect(ASMA_SOURCE.url).toMatch(/^https:\/\/aladhan\.com/);
    expect(ASMA_SOURCE.note).toMatch(/licen[cs]e/i);
  });
});

describe("search", () => {
  it("normalises case, diacritics and apostrophes", () => {
    expect(normalise("  Al 'Aleem ")).toBe("al aleem");
    expect(normalise("Ár-Raḥmān")).toBe("arrahman");
    expect(normalise("الرَّحْمَنُ")).toBe("الرحمن");
    expect(looseKey("Ar Raheem")).toBe(looseKey("ar-rahim"));
  });
  it("finds by number exactly", () => {
    expect(searchAsma("1").map((a) => a.n)).toEqual([1]);
    expect(searchAsma("99").map((a) => a.n)).toEqual([99]);
    expect(searchAsma("100")).toEqual([]);
  });
  it("finds by transliteration, meaning, Roman Urdu and Arabic without diacritics", () => {
    expect(searchAsma("rahman").map((a) => a.n)).toContain(1);
    expect(searchAsma("RAHIM").map((a) => a.n)).toContain(2);
    expect(searchAsma("merciful").map((a) => a.n)).toContain(2);
    expect(searchAsma("rizq").map((a) => a.n)).toContain(17);
    expect(searchAsma("الرحمن").map((a) => a.n)).toContain(1);
    expect(searchAsma("")).toHaveLength(99);
    expect(searchAsma("xylophone")).toEqual([]);
  });
});

describe("name of the day", () => {
  it("is deterministic and advances by one each day", () => {
    expect(nameOfDay("2026-12-06")).toBe(nameOfDay("2026-12-06"));
    const a = nameOfDay("2026-12-06").n, b = nameOfDay("2026-12-07").n;
    expect(b).toBe(a === 99 ? 1 : a + 1);
  });
  it("cycles through all 99 names", () => {
    const seen = new Set<number>();
    for (let i = 0; i < 99; i++) seen.add(nameOfDay(new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10)).n);
    expect(seen.size).toBe(99);
  });
  it("nextUnlearned returns the first unlearned name", () => {
    expect(nextUnlearned(new Set())?.n).toBe(1);
    expect(nextUnlearned(new Set([1, 2]))?.n).toBe(3);
    expect(nextUnlearned(new Set(ASMA.map((a) => a.n)))).toBeUndefined();
  });
});

describe("quiz", () => {
  it("is deterministic for a day seed", () => {
    const s = daySeed("2026-12-06");
    expect(daySeed("2026-12-06")).toBe(s);
    expect(buildAsmaQuiz(s)).toEqual(buildAsmaQuiz(s));
    expect(buildAsmaQuiz(daySeed("2026-12-07"))).not.toEqual(buildAsmaQuiz(s));
  });
  it("has 10 questions in both directions, the answer among 4 options exactly once", () => {
    for (let d = 0; d < 40; d++) {
      const day = new Date(Date.UTC(2026, 0, 1 + d)).toISOString().slice(0, 10);
      const qs = buildAsmaQuiz(daySeed(day));
      expect(qs).toHaveLength(10);
      expect(new Set(qs.map((q) => q.n)).size).toBe(10);
      expect(new Set(qs.map((q) => q.dir))).toEqual(new Set(["ar2meaning", "meaning2ar"]));
      for (const q of qs) {
        expect(q.options).toHaveLength(4);
        expect(q.options.filter((n) => n === q.n)).toHaveLength(1);
        expect(q.options[q.answer]).toBe(q.n);
        const qq = asmaQuizQ(q);
        for (const lang of ["en", "ur-Latn"] as const) {
          const opts = qq.options[lang]!;
          expect(new Set(opts).size, `${day} ${q.id} ${lang}`).toBe(4);
        }
      }
    }
  });
  it("respects a restricted pool when large enough", () => {
    const pool = ASMA.slice(0, 12);
    expect(buildAsmaQuiz(5, 10, pool).every((q) => q.n <= 12)).toBe(true);
    expect(ASMA_QUIZ(5)).toHaveLength(10);
    expect(ASMA_QUIZ(5)[0].source).toBe(ASMA_SOURCE.name);
  });
});
