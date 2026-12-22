import { describe, it, expect } from "vitest";
import { ALL_PRAYERS, FARD, NAFL } from "./prayers";
import { ADHKAR, PERIODS, adhkarFor } from "./adhkar";
import { REMINDERS } from "./reminders";

describe("prayer content", () => {
  it("includes tahajjud, witr, duha, ishraq and the five fard", () => {
    const keys = ALL_PRAYERS.map((p) => p.key);
    for (const k of ["fajr", "dhuhr", "asr", "maghrib", "isha", "tahajjud", "witr", "duha", "ishraq", "taraweeh", "rawatib"]) expect(keys).toContain(k);
    expect(FARD).toHaveLength(5);
    expect(NAFL.length).toBeGreaterThanOrEqual(6);
  });
  it("every prayer has at least one benefit with a reference and grading", () => {
    for (const p of ALL_PRAYERS) {
      expect(p.benefits.length, p.name).toBeGreaterThan(0);
      for (const b of p.benefits) { expect(b.reference.length, p.name).toBeGreaterThan(3); expect(b.grading.length).toBeGreaterThan(2); expect(b.text.length).toBeGreaterThan(10); }
    }
  });
  it("prayer keys are unique", () => expect(new Set(ALL_PRAYERS.map((p) => p.key)).size).toBe(ALL_PRAYERS.length));
});

describe("adhkar content", () => {
  it("ids are unique and every period has entries", () => {
    expect(new Set(ADHKAR.map((d) => d.id)).size).toBe(ADHKAR.length);
    for (const p of PERIODS) expect(adhkarFor(p.key).length, p.key).toBeGreaterThan(0);
  });
  it("every dhikr has a reference, a positive count and either Arabic text or a Quran pointer — never both", () => {
    for (const d of ADHKAR) {
      expect(d.reference.length, d.id).toBeGreaterThan(3);
      expect(d.count).toBeGreaterThan(0);
      expect(!!d.arabic !== !!d.quran, d.id).toBe(true);
    }
  });
  it("Quranic adhkar point at valid ayah ranges (Quran text is never typed in the source)", () => {
    const counts: Record<number, number> = { 2: 286, 112: 4, 113: 5, 114: 6 };
    for (const d of ADHKAR) for (const q of d.quran ?? []) { expect(q.from).toBeGreaterThanOrEqual(1); expect(q.to).toBeLessThanOrEqual(counts[q.surah]); }
  });
  it("reminders all carry a reference", () => { for (const r of REMINDERS) expect(r.reference.length).toBeGreaterThan(3); });
});
