import { describe, expect, it } from "vitest";
import type { TafseerLesson } from "@/content/lesson-types";
import {
  buildPassages, compact, lessonTopics, countBySurah, dailyPick, fixedGroups, formatRef, groupEntries, matchSurahs, nextUnlearned, parseBookmarkKey,
  parsePassageKey, parseRangeSlug, parseRefQuery, parseVerseKey, passageKey, passagesFromSegments, pickSession, searchLessons,
  segmentsFor, shareSlice, tileSegments, tilesExactly, versesRange, bookmarkKey, type RawEntry,
} from "./tafseer-passages";
import { SURAHS } from "./tafseer-surahs";

/* Fixtures shaped exactly like the live Quran.com responses (texts replaced by placeholders). */
/** FIRST-KEY editions (169/168/159): one entry per ayah, passage text on its first ayah, rest empty. */
const firstKey = (surah: number, total: number, starts: number[]): RawEntry[] =>
  Array.from({ length: total }, (_, i) => ({ verse_key: `${surah}:${i + 1}`, text: starts.includes(i + 1) ? `<p>T${i + 1}</p>` : "" }));
/** LAST-KEY editions (817/818): only one entry per passage, keyed by its last ayah. */
const lastKey = (surah: number, keys: number[]): RawEntry[] => keys.map((k) => ({ verse_key: `${surah}:${k}`, text: `<p>E${k}</p>` }));

// Non-empty keys observed live (2026-12) — Al-Baqarah (286) and Ya-Sin (83).
const B169 = [1,2,3,4,5,6,7,8,10,11,13,14,16,17,19,21,23,25,26,28,29,30,31,34,35,37,38,40,42,44,45,47,48,49,51,54,55,57,58,60,61,62,63,65,67,68,72,74,75,78,80,81,83,84,87,88,89,90,91,93,94,97,99,104,106,108,109,111,114,115,116,118,119,120,122,124,125,126,129,130,133,135,136,137,139,142,144,145,146,148,149,151,153,155,158,159,163,164,165,168,170,172,174,177,178,180,183,185,186,187,188,189,190,194,195,196,197,198,199,200,203,204,208,210,211,213,214,215,216,217,219,221,222,224,226,228,229,231,232,233,234,235,236,237,238,240,243,246,247,248,249,250,253,254,255,256,257,258,259,260,261,262,265,266,267,270,272,275,276,278,282,283,284,285];
const B817 = [1,5,7,13,18,20,24,25,28,29,30,31,33,34,36,39,41,46,52,57,60,61,62,66,68,71,73,74,77,82,83,86,88,90,93,96,98,101,103,104,105,109,112,114,119,121,124,125,126,128,129,131,134,136,141,142,143,145,147,150,152,155,156,158,163,164,165,170,171,173,176,177,179,182,184,185,187,188,189,191,193,194,195,196,200,201,203,204,212,213,214,215,216,217,218,219,220,221,223,225,228,229,230,231,232,233,235,237,240,242,244,246,247,248,249,250,252,253,254,257,258,260,261,262,264,265,266,268,272,273,274,275,277,280,281,282,285,286];
const Y169 = [1,8,13,18,20,26,30,33,37,41,45,48,51,55,59,63,68,71,74,77,81];
const Y817 = [6,11,12,19,20,27,32,36,40,44,47,49,53,58,60,65,68,70,76,83];

describe("surah metadata", () => {
  it("has 114 surahs and 6236 ayahs", () => {
    expect(SURAHS).toHaveLength(114);
    expect(SURAHS.reduce((n, s) => n + s.ayahs, 0)).toBe(6236);
    expect(new Set(SURAHS.map((s) => s.order)).size).toBe(114);
  });
});

describe("groupEntries / buildPassages", () => {
  it("FIRST-KEY (Ibn Kathir live shape): empty entries join the previous passage", () => {
    const g = groupEntries(firstKey(2, 286, B169), 286);
    expect(g.convention).toBe("first-key");
    const b = buildPassages(firstKey(2, 286, B169), 286);
    expect(b.grouping).toBe("source");
    expect(b.passages).toHaveLength(174);
    expect(tilesExactly(b.passages, 286)).toBe(true);
    expect(b.passages.find((p) => p.from === 8)).toEqual({ from: 8, to: 9 });
    expect(b.passages.find((p) => p.from === 255)).toEqual({ from: 255, to: 255 });
    expect(b.passages.at(-1)).toEqual({ from: 285, to: 286 });
    expect(Math.max(...b.passages.map((p) => p.to - p.from + 1))).toBe(5);
  });

  it("LAST-KEY (Tazkirul Quran live shape): each key closes a passage", () => {
    const b = buildPassages(lastKey(2, B817), 286);
    expect(b.convention).toBe("last-key");
    expect(b.passages).toHaveLength(138);
    expect(b.passages.slice(0, 4)).toEqual([{ from: 1, to: 1 }, { from: 2, to: 5 }, { from: 6, to: 7 }, { from: 8, to: 13 }]);
    expect(tilesExactly(b.passages, 286)).toBe(true);
  });

  it("Ya-Sin in both editions tiles 1..83", () => {
    const a = buildPassages(firstKey(36, 83, Y169), 83), b = buildPassages(lastKey(36, Y817), 83);
    expect(a.passages).toHaveLength(21);
    expect(b.passages).toHaveLength(20);
    expect(tilesExactly(a.passages, 83) && tilesExactly(b.passages, 83)).toBe(true);
  });

  it("unsorted, duplicated and out-of-range entries are cleaned", () => {
    const entries: RawEntry[] = [
      { verse_key: "9:7", text: "<p>c</p>" }, { verse_key: "9:3", text: "<p>b</p>" }, { verse_key: "9:3", text: "" },
      { verse_key: "9:99", text: "<p>x</p>" }, { verse_key: "bad", text: "<p>y</p>" }, { verse_key: "9:1", text: "<p>a</p>" },
    ];
    const b = buildPassages(entries, 10);
    expect(b.passages).toEqual([{ from: 1, to: 1 }, { from: 2, to: 3 }, { from: 4, to: 7 }, { from: 8, to: 10 }]);
    expect(tilesExactly(b.passages, 10)).toBe(true);
  });

  it("explicit `verses` ranges are used and overlaps resolved", () => {
    const entries: RawEntry[] = [
      { verse_key: "2:3", text: "A", verses: { "2:2": {}, "2:3": {}, "2:4": {}, "2:5": {} } },
      { verse_key: "2:5", text: "A", verses: { "2:2": {}, "2:5": {} } },
      { verse_key: "2:6", text: "B", verses: ["2:6", "2:7"] },
    ];
    const g = groupEntries(entries, 8);
    expect(g.convention).toBe("range");
    expect(tileSegments(g.segments, 8).map((s) => [s.from, s.to, s.html])).toEqual([[1, 1, ""], [2, 5, "A"], [6, 7, "B"], [8, 8, ""]]);
  });

  it("per-verse editions merge identical consecutive text; no grouping at all → Noor groups ≤ 5", () => {
    const same: RawEntry[] = Array.from({ length: 12 }, (_, i) => ({ verse_key: `5:${i + 1}`, text: i >= 2 && i <= 4 ? "<p>S</p>" : `<p>${i}</p>` }));
    const g = groupEntries(same, 12);
    expect(g.convention).toBe("per-verse");
    expect(g.segments.find((s) => s.from === 3)).toMatchObject({ from: 3, to: 5 });

    const flat: RawEntry[] = Array.from({ length: 23 }, (_, i) => ({ verse_key: `5:${i + 1}`, text: `<p>${i}</p>` }));
    const b = buildPassages(flat, 23);
    expect(b.grouping).toBe("noor");
    expect(b.passages.every((p) => p.to - p.from + 1 <= 5)).toBe(true);
    expect(tilesExactly(b.passages, 23)).toBe(true);
  });

  it("short surahs keep per-verse passages (e.g. Al-Fatihah in Ibn Kathir)", () => {
    const b = buildPassages(firstKey(1, 7, [1, 2, 3, 4, 5, 6, 7]), 7);
    expect(b.grouping).toBe("source");
    expect(b.passages).toHaveLength(7);
  });

  it("leading empties join the first passage; empty response → Noor groups", () => {
    const b = buildPassages(firstKey(3, 6, [3, 5]), 6);
    expect(b.passages).toEqual([{ from: 1, to: 4 }, { from: 5, to: 6 }]);
    const e = buildPassages([], 9);
    expect(e.grouping).toBe("noor");
    expect(e.passages).toEqual([{ from: 1, to: 5 }, { from: 6, to: 9 }]);
  });

  it("long stretches without source text are split but still tile", () => {
    const r = passagesFromSegments([{ from: 1, to: 2, html: "a" }], 20);
    expect(r.grouping).toBe("source");
    expect(tilesExactly(r.passages, 20)).toBe(true);
    expect(r.passages.every((p) => p.to - p.from + 1 <= 5 || p.from === 1)).toBe(true);
  });

  it("every surah tiles exactly for synthetic first-key and last-key data", () => {
    for (const s of SURAHS) {
      const starts = Array.from({ length: s.ayahs }, (_, i) => i + 1).filter((a) => a === 1 || (a * 7 + s.number) % 3 === 0);
      expect(tilesExactly(buildPassages(firstKey(s.number, s.ayahs, starts), s.ayahs).passages, s.ayahs)).toBe(true);
      const keys = Array.from({ length: s.ayahs }, (_, i) => i + 1).filter((a) => a === s.ayahs || a % 4 === 0);
      expect(tilesExactly(buildPassages(lastKey(s.number, keys), s.ayahs).passages, s.ayahs)).toBe(true);
    }
  });
});

describe("fixedGroups / tilesExactly / segmentsFor", () => {
  it("splits evenly", () => {
    expect(fixedGroups(7)).toEqual([{ from: 1, to: 4 }, { from: 5, to: 7 }]);
    expect(fixedGroups(10)).toEqual([{ from: 1, to: 5 }, { from: 6, to: 10 }]);
    expect(fixedGroups(3)).toEqual([{ from: 1, to: 3 }]);
    expect(fixedGroups(0)).toEqual([]);
  });
  it("detects gaps and overlaps", () => {
    expect(tilesExactly([{ from: 1, to: 2 }, { from: 4, to: 5 }], 5)).toBe(false);
    expect(tilesExactly([{ from: 1, to: 3 }, { from: 3, to: 5 }], 5)).toBe(false);
    expect(tilesExactly([{ from: 1, to: 4 }], 5)).toBe(false);
  });
  it("finds the commentary covering a passage", () => {
    const segs = tileSegments([{ from: 1, to: 1, html: "a" }, { from: 2, to: 5, html: "b" }, { from: 6, to: 7, html: "c" }], 8);
    expect(segmentsFor(segs, 3, 6).map((s) => s.html)).toEqual(["b", "c"]);
    expect(segmentsFor(segs, 8, 8)).toEqual([]);
  });
});

describe("keys", () => {
  it("formats and parses passage keys", () => {
    expect(passageKey(2, 255, 257)).toBe("2:255-257");
    expect(parsePassageKey("2:255-257")).toEqual({ surah: 2, from: 255, to: 257 });
    expect(parsePassageKey("2:255")).toEqual({ surah: 2, from: 255, to: 255 });
    expect(parsePassageKey("115:1-2")).toBeNull();
    expect(parsePassageKey("2:9-3")).toBeNull();
    expect(parseBookmarkKey(bookmarkKey(36, 1, 7))).toEqual({ surah: 36, from: 1, to: 7 });
    expect(parseBookmarkKey("2:255")).toBeNull();
  });
  it("parses route slugs", () => {
    expect(parseRangeSlug("5-12")).toEqual({ from: 5, to: 12, single: false });
    expect(parseRangeSlug("5%E2%80%9312")).toEqual({ from: 5, to: 12, single: false });
    expect(parseRangeSlug("7")).toEqual({ from: 7, to: 7, single: true });
    expect(parseRangeSlug("0")).toBeNull();
    expect(parseRangeSlug("a-b")).toBeNull();
    expect(parseRangeSlug("1-2-3")).toBeNull();
  });
  it("verse keys, verses ranges and refs", () => {
    expect(parseVerseKey("36:12")).toEqual({ surah: 36, ayah: 12 });
    expect(parseVerseKey("36")).toBeNull();
    expect(versesRange({ "2:8": {}, "2:9": {} })).toEqual({ from: 8, to: 9 });
    expect(versesRange(null)).toBeNull();
    expect(formatRef(2, 255, 255)).toBe("2:255");
    expect(formatRef(2, 1, 5)).toBe("2:1–5");
  });
});

describe("search helpers", () => {
  it("parses reference queries", () => {
    expect(parseRefQuery("2:255")).toEqual({ surah: 2, from: 255, to: 255 });
    expect(parseRefQuery(" 2 255 ")).toEqual({ surah: 2, from: 255, to: 255 });
    expect(parseRefQuery("2:255-257")).toEqual({ surah: 2, from: 255, to: 257 });
    expect(parseRefQuery("36")).toEqual({ surah: 36 });
    expect(parseRefQuery("2:300")).toBeNull();
    expect(parseRefQuery("115")).toBeNull();
    expect(parseRefQuery("kahf")).toBeNull();
  });
  it("matches surah names loosely", () => {
    expect(compact("Ya-Sin")).toBe("yasin");
    expect(matchSurahs("yasin").map((s) => s.number)).toEqual([36]);
    expect(matchSurahs("baqara").map((s) => s.number)).toEqual([2]);
    expect(matchSurahs("Al Kahf").map((s) => s.number)).toEqual([18]);
    expect(matchSurahs("kahf").map((s) => s.number)).toEqual([18]);
    expect(matchSurahs("112").map((s) => s.number)).toEqual([112]);
    expect(matchSurahs("the cow").map((s) => s.number)).toEqual([2]);
    expect(matchSurahs("")).toHaveLength(114);
  });

  const L = (id: string, surah: number, from: number, to: number, topics: string[], why = "", kw?: string[]): TafseerLesson => ({
    id, surah, from, to, topics, keywords: kw ? { en: kw, "ur-Latn": ["sabr"] } : undefined, why: { en: why }, learn: { en: ["x"] }, apply: { en: ["y"] }, reflect: { en: "q" },
  });
  const lessons = [L("a", 2, 153, 157, ["patience"], "Hardship and trust", ["trial"]), L("b", 17, 23, 24, ["parents"], "Kindness at home"), L("c", 1, 1, 7, ["prayer"], "patience is mentioned")];

  it("searches lessons by topic, keyword and text, best first", () => {
    expect(searchLessons(lessons, "patience", "en").map((l) => l.id)).toEqual(["a", "c"]);
    expect(searchLessons(lessons, "trial", "en").map((l) => l.id)).toEqual(["a"]);
    expect(searchLessons(lessons, "sabr", "ur-Latn").map((l) => l.id)).toEqual(["a"]);
    expect(searchLessons(lessons, "sabr", "en")).toEqual([]);
    expect(searchLessons(lessons, "kindness home", "en").map((l) => l.id)).toEqual(["b"]);
    expect(searchLessons([], "anything", "en")).toEqual([]);
    expect(searchLessons(lessons, "a", "en")).toEqual([]);
  });

  it("works on the real (concurrently edited) lesson list", async () => {
    const { LESSONS } = await import("@/content/lessons");
    for (const tp of lessonTopics(LESSONS).slice(0, 5)) expect(searchLessons(LESSONS, tp, "ur-Latn").length).toBeGreaterThan(0);
    expect(() => pickSession(LESSONS, [], null)).not.toThrow();
  });

  it("daily pick is deterministic", () => {
    expect(dailyPick([1, 2, 3], "2026-12-06")).toBe(dailyPick([1, 2, 3], "2026-12-06"));
    expect(dailyPick([], "2026-12-06")).toBeUndefined();
  });

  it("progress helpers", () => {
    expect(countBySurah(["2:1-5", "2:6-7", "36:1-7", "junk"])).toEqual(new Map([[2, 2], [36, 1]]));
    const ps = [{ from: 1, to: 2 }, { from: 3, to: 4 }, { from: 5, to: 6 }];
    expect(nextUnlearned(ps, 9, new Set(["9:3-4"]), 2)).toEqual({ from: 5, to: 6 });
    expect(nextUnlearned(ps, 9, new Set(["9:3-4", "9:5-6"]), 2)).toEqual({ from: 1, to: 2 });
    expect(nextUnlearned(ps, 9, new Set(["9:1-2", "9:3-4", "9:5-6"]))).toBeUndefined();
  });

  it("5-minute session target", () => {
    expect(pickSession(lessons, [], null)).toEqual({ kind: "lesson", surah: 1, ayah: 1 });
    expect(pickSession(lessons, ["1:1-7"], null)).toEqual({ kind: "lesson", surah: 2, ayah: 153 });
    expect(pickSession([], [], "18:10-12")).toEqual({ kind: "continue", surah: 18, after: 9 });
    expect(pickSession([], [], null)).toEqual({ kind: "start", surah: 1, ayah: 1 });
  });

  it("share slice keeps whole ayahs only", () => {
    const a = [{ text: "x".repeat(300) }, { text: "y".repeat(300) }, { text: "z".repeat(10) }];
    expect(shareSlice(a, 520)).toHaveLength(1);
    expect(shareSlice([{ text: "x".repeat(900) }], 520)).toHaveLength(1);
    expect(shareSlice(a, 1000)).toHaveLength(3);
  });
});
