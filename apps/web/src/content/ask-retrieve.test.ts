import { describe, expect, it } from "vitest";
import { ARABIC_SCRIPT, contextFor, retrieve, stripArabic } from "./ask-retrieve";

describe("ask retrieval", () => {
  it("finds a verified du'a for everyday situations, including Roman Urdu words", () => {
    expect(retrieve("dua for travel").some((s) => s.kind !== "link" && /travel|journey/i.test(s.title + (s.kind === "dhikr" ? s.translation : s.kind === "quran-dua" ? s.when : "")))).toBe(true);
    expect(retrieve("safar ki dua").length).toBeGreaterThan(0);
    expect(retrieve("dua before sleep").some((s) => s.kind === "dhikr")).toBe(true);
  });
  it("returns nothing for gibberish or empty questions", () => {
    expect(retrieve("")).toEqual([]);
    expect(retrieve("zzqxv plorf")).toEqual([]);
  });
  it("never puts Arabic into the model context", () => {
    for (const q of ["dua for sleep", "forgiveness", "morning", "protection", "anxiety"]) expect(new RegExp(ARABIC_SCRIPT.source).test(contextFor(retrieve(q)))).toBe(false);
  });
  it("caps results and keeps sources unique", () => {
    const r = retrieve("forgiveness repent sins", 4);
    expect(r.length).toBeLessThanOrEqual(5);
    expect(new Set(r.map((s) => s.id)).size).toBe(r.length);
  });
  it("strips Arabic script from model output", () => {
    const { text, removed } = stripArabic("Say this: رَبَّنَا آتِنَا (see 2:201) and make du'a.");
    expect(removed).toBe(true);
    expect(text).not.toMatch(/[\u0600-\u06FF]/);
    expect(text).toContain("2:201");
    expect(stripArabic("Plain answer.")).toEqual({ text: "Plain answer.", removed: false });
  });
});
