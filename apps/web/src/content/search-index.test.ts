import { describe, expect, it } from "vitest";
import { buildIndex, norm, searchIndex } from "./search-index";

describe("global search index", () => {
  const en = buildIndex("en");
  const ur = buildIndex("ur-Latn");
  it("covers surahs, lessons, duas, prophets, names, hadith and calendar", () => {
    const kinds = new Set(en.map((i) => i.kind));
    for (const k of ["surah", "tafseer", "dua", "prophet", "name", "hadith", "calendar"]) expect(kinds.has(k as never), k).toBe(true);
    expect(en.filter((i) => i.kind === "surah")).toHaveLength(114);
    expect(en.filter((i) => i.kind === "name")).toHaveLength(99);
  });
  it("has unique ids and same size in both languages", () => {
    expect(new Set(en.map((i) => i.id)).size).toBe(en.length);
    expect(ur.length).toBe(en.length);
  });
  it("finds things by title, topic and number", () => {
    expect(searchIndex(en, "baqarah")[0]?.id).toBe("surah:2");
    expect(searchIndex(en, "patience").some((i) => i.kind === "tafseer")).toBe(true);
    expect(searchIndex(en, "ramadan").some((i) => i.kind === "calendar")).toBe(true);
    expect(searchIndex(en, "rahma").some((i) => i.kind === "name")).toBe(true);
  });
  it("requires every word to match and ignores empty queries", () => {
    expect(searchIndex(en, "")).toEqual([]);
    expect(searchIndex(en, "baqarah zzzzqqq")).toEqual([]);
  });
  it("normalises case and diacritics", () => { expect(norm("Ar-Raḥmān")).toBe(norm("ar rahman")); });
  it("every href is an in-app path", () => { expect(en.every((i) => i.href.startsWith("/"))).toBe(true); });
});
