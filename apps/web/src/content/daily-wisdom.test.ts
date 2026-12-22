import { describe, expect, it } from "vitest";
import { WISDOM, wisdomForDay } from "./daily-wisdom";

describe("daily wisdom", () => {
  it("has unique ids and a source on every hadith", () => {
    expect(new Set(WISDOM.map((w) => w.id)).size).toBe(WISDOM.length);
    for (const w of WISDOM) if (w.kind === "hadith") { expect(w.ref).toMatch(/^Sahih al-Bukhari \d+$/); expect(w.en.length).toBeGreaterThan(20); expect(w.ur.length).toBeGreaterThan(20); }
  });
  it("stores Quran references only, never text", () => {
    for (const w of WISDOM) if (w.kind === "quran") { expect(Object.keys(w).sort()).toEqual(["from", "id", "kind", "surah", "theme", "to"]); expect(w.surah).toBeGreaterThanOrEqual(1); expect(w.from).toBeLessThanOrEqual(w.to); }
  });
  it("gives the same quote all day and rotates daily", () => {
    expect(wisdomForDay(new Date(2026, 11, 10, 1)).id).toBe(wisdomForDay(new Date(2026, 11, 10, 23)).id);
    const seen = new Set(Array.from({ length: WISDOM.length }, (_, i) => wisdomForDay(new Date(2026, 11, 10 + i)).id));
    expect(seen.size).toBe(WISDOM.length);
  });
  it("shift moves to a different quote and handles negatives", () => {
    const d = new Date(2026, 11, 10);
    expect(wisdomForDay(d, 1).id).not.toBe(wisdomForDay(d, 0).id);
    expect(wisdomForDay(d, -3)).toBeTruthy();
  });
});
