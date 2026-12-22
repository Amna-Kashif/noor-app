import { describe, it, expect } from "vitest";
import { CALENDAR_EVENTS, ENTRY_TYPES, EVERY_MONTH, MONTHS, MONTH_QUIZ, MOON_SIGHTING, eventsOn, quizForMonth, sourceLabel, type Source } from "./months";
import { HIJRI_MONTHS, hijriOf } from "@/lib/hijri";
import { hijriMonthGrid, upcomingHijriEvents } from "@/components/calendar/hijri-grid";

// Ayah count of each surah (from the alquran.cloud surah index).
const AYAHS = [7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6];
// Arabic script blocks; the honorific ﷺ (U+FDFA) is allowed, as elsewhere in the app.
const AR = /[؀-ۿݐ-ݿﭐ-ﷹﷻ-﷿ﹰ-﻿]/;
const COLLECTIONS = ["bukhari", "muslim", "abudawud", "tirmidhi", "nasai", "ibnmajah"];
const allEntries = [...MONTHS.flatMap((m) => m.entries), ...EVERY_MONTH];

function checkQuran(s: Source, ctx: string) {
  if (s.kind !== "quran") return;
  expect(s.surah, ctx).toBeGreaterThanOrEqual(1); expect(s.surah, ctx).toBeLessThanOrEqual(114);
  expect(s.from, ctx).toBeGreaterThanOrEqual(1);
  expect(s.to, ctx).toBeGreaterThanOrEqual(s.from);
  expect(s.to, `${ctx} ${s.surah}:${s.to}`).toBeLessThanOrEqual(AYAHS[s.surah - 1]);
}

describe("Hijri months content", () => {
  it("has the 12 months in order with unique ids", () => {
    expect(MONTHS.map((m) => m.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    expect(new Set(MONTHS.map((m) => m.id)).size).toBe(12);
    expect(MONTHS[0].id).toBe("muharram"); expect(MONTHS[8].id).toBe("ramadan"); expect(MONTHS[11].id).toBe("dhul-hijjah");
    expect(HIJRI_MONTHS.length).toBe(12);
  });
  it("marks exactly the four sacred months (Quran 9:36, Bukhari 4662)", () => {
    expect(MONTHS.filter((m) => m.sacred).map((m) => m.n)).toEqual([1, 7, 11, 12]);
  });
  it("entry ids are unique", () => {
    expect(new Set(allEntries.map((e) => e.id)).size).toBe(allEntries.length);
  });
  it("every entry has one valid type, en + Roman Urdu text without Arabic script, and a source", () => {
    for (const e of allEntries) {
      expect(ENTRY_TYPES, e.id).toContain(e.type);
      for (const s of [e.title, e.text]) {
        expect(s.en.length, e.id).toBeGreaterThan(3);
        expect(s["ur-Latn"]?.length ?? 0, e.id).toBeGreaterThan(3);
        expect(AR.test(s.en), `${e.id} en`).toBe(false);
        expect(AR.test(s["ur-Latn"]!), `${e.id} ur`).toBe(false);
      }
      expect(e.sources.length, e.id).toBeGreaterThan(0);
    }
  });
  it("established entries cite the Quran or a hadith", () => {
    for (const e of allEntries.filter((x) => x.type === "established")) expect(e.sources.some((s) => s.kind !== "note"), e.id).toBe(true);
  });
  it("historical entries name a source or say dates vary", () => {
    for (const e of allEntries.filter((x) => x.type === "historical")) expect(e.sources.some((s) => s.kind === "note" || s.kind === "hadith"), e.id).toBe(true);
  });
  it("every Quran reference points at a real ayah range", () => {
    for (const e of allEntries) e.sources.forEach((s) => checkQuran(s, e.id));
    MOON_SIGHTING.sources.forEach((s) => checkQuran(s, "moon"));
    for (const m of MONTHS) for (const r of m.reflections) if (r.dua) checkQuran({ kind: "quran", ...r.dua }, m.id);
  });
  it("hadith sources include a known collection and a positive number", () => {
    for (const e of allEntries) for (const s of e.sources) if (s.kind === "hadith") {
      expect(COLLECTIONS, e.id).toContain(s.collection);
      expect(Number.isInteger(s.number) && s.number > 0, e.id).toBe(true);
      // Sunan collections must show the dataset grading
      if (s.collection !== "bukhari" && s.collection !== "muslim") expect(s.grade, `${e.id} ${s.collection} ${s.number}`).toBeTruthy();
    }
  });
  it("note sources are localized and Arabic-free", () => {
    for (const e of allEntries) for (const s of e.sources) if (s.kind === "note") {
      expect(s.ref.en.length).toBeGreaterThan(3); expect(s.ref["ur-Latn"]).toBeTruthy(); expect(AR.test(s.ref["ur-Latn"]!)).toBe(false);
    }
  });
  it("months without a specific virtue say so instead of inventing one", () => {
    for (const id of ["safar", "rabi-al-awwal", "rabi-al-thani", "jumada-al-ula", "jumada-al-akhirah"]) {
      const m = MONTHS.find((x) => x.id === id)!;
      expect(m.noSpecificVirtue?.en, id).toBeTruthy(); expect(m.noSpecificVirtue?.["ur-Latn"], id).toBeTruthy();
    }
  });
  it("each month has meaning or a 'sources vary' note, goals, reflections and a learning journey", () => {
    for (const m of MONTHS) {
      expect(!!m.meaning || !!m.meaningNote, m.id).toBe(true);
      expect(m.arabic.length).toBeGreaterThan(1);
      expect(m.goals.length, m.id).toBeGreaterThanOrEqual(3);
      expect(m.reflections.length, m.id).toBeGreaterThanOrEqual(2);
      expect(m.journey.length, m.id).toBeGreaterThanOrEqual(3);
      expect(m.journey.length, m.id).toBeLessThanOrEqual(4);
      for (const j of m.journey) { expect(j.href.startsWith("/"), m.id).toBe(true); expect(j.label["ur-Latn"]).toBeTruthy(); }
      for (const s of [m.summary, ...m.goals, ...m.reflections.map((r) => r.text), ...m.journey.map((j) => j.label)]) {
        expect(s["ur-Latn"], m.id).toBeTruthy(); expect(AR.test(s["ur-Latn"]!), m.id).toBe(false);
      }
    }
  });
  it("calendar events are within the month", () => {
    for (const e of CALENDAR_EVENTS) { expect(e.day).toBeGreaterThanOrEqual(1); expect(e.toDay ?? e.day).toBeLessThanOrEqual(30); expect(e.toDay ?? e.day).toBeGreaterThanOrEqual(e.day); }
    expect(eventsOn(1, 10).map((e) => e.id)).toContain("muh-ashura");
    expect(eventsOn(12, 9).map((e) => e.id)).toEqual(expect.arrayContaining(["dh-ten", "dh-arafah"]));
    expect(eventsOn(9, 25).map((e) => e.id)).toContain("ram-qadr");
  });
  it("has a month-start (moon sighting) explanation with sources", () => {
    expect(MOON_SIGHTING.text.en).toMatch(/moon/i);
    expect(MOON_SIGHTING.text["ur-Latn"]).toBeTruthy();
    expect(MOON_SIGHTING.sources.length).toBeGreaterThan(1);
  });
  it("source labels render", () => {
    expect(sourceLabel({ kind: "quran", surah: 9, from: 36, to: 36 }, "en")).toBe("Quran 9:36");
    expect(sourceLabel({ kind: "hadith", collection: "bukhari", number: 1969 }, "en")).toBe("Sahih al-Bukhari 1969");
  });
});

describe("Hijri month grid & upcoming events", () => {
  const now = new Date(2026, 11, 6, 9);
  it("maps every day of the current Hijri month to consecutive civil dates and contains today", () => {
    const h = hijriOf(now);
    const g = hijriMonthGrid(h.year, h.month, now);
    expect([29, 30]).toContain(g.length);
    expect(g.days.length).toBe(g.length);
    for (let i = 1; i < g.days.length; i++) expect(Math.round((g.days[i].date.getTime() - g.days[i - 1].date.getTime()) / 86_400_000)).toBe(1);
    const idx = g.days.findIndex((d) => d.date.toDateString() === now.toDateString());
    expect(idx + 1).toBe(h.day);
    expect(hijriOf(g.days[0].date).day).toBe(1);
  });
  it("works for other months/years and respects the adjustment", () => {
    for (const [y, m] of [[1448, 9], [1449, 1], [1447, 12]]) {
      const g = hijriMonthGrid(y, m, now);
      expect(hijriOf(g.days[0].date)).toMatchObject({ year: y, month: m, day: 1 });
      expect(hijriOf(g.days[g.length - 1].date)).toMatchObject({ year: y, month: m, day: g.length });
    }
    const a = hijriMonthGrid(1448, 9, now, 0), b = hijriMonthGrid(1448, 9, now, 1);
    expect(Math.round((a.start.getTime() - b.start.getTime()) / 86_400_000)).toBe(1);
  });
  it("lists the next 8 events in date order with days remaining", () => {
    const u = upcomingHijriEvents(now, 0, 8);
    expect(u.length).toBe(8);
    for (let i = 1; i < u.length; i++) expect(u[i].inDays).toBeGreaterThanOrEqual(u[i - 1].inDays);
    for (const x of u) { const h = hijriOf(x.date); expect(h.month).toBe(x.event.month); }
  });
});

describe("month quiz", () => {
  it("has at least 20 questions with unique ids, valid answers and sources", () => {
    expect(MONTH_QUIZ.length).toBeGreaterThanOrEqual(20);
    expect(new Set(MONTH_QUIZ.map((x) => x.id)).size).toBe(MONTH_QUIZ.length);
    for (const x of MONTH_QUIZ) {
      expect(x.options.en.length, x.id).toBeGreaterThanOrEqual(2);
      expect(x.options["ur-Latn"]?.length, x.id).toBe(x.options.en.length);
      expect(x.answer, x.id).toBeGreaterThanOrEqual(0);
      expect(x.answer, x.id).toBeLessThan(x.options.en.length);
      expect(x.source.length, x.id).toBeGreaterThan(5);
      expect(x.month).toBeGreaterThanOrEqual(0); expect(x.month).toBeLessThanOrEqual(12);
      for (const s of [x.q["ur-Latn"]!, x.explanation["ur-Latn"]!, ...x.options["ur-Latn"]!]) expect(AR.test(s), x.id).toBe(false);
    }
  });
  it("every month has at least one question and quizForMonth returns 5 distinct, month-first", () => {
    for (let m = 1; m <= 12; m++) {
      expect(MONTH_QUIZ.some((x) => x.month === m), `month ${m}`).toBe(true);
      const set = quizForMonth(m);
      expect(set.length).toBe(5);
      expect(new Set(set.map((x) => x.id)).size).toBe(5);
      expect(set[0].month).toBe(m);
    }
  });
  it("Quran sources in the quiz are real ayahs", () => {
    for (const x of MONTH_QUIZ) for (const m of x.source.matchAll(/Quran (\d+):(\d+)/g)) {
      const s = Number(m[1]), a = Number(m[2]);
      expect(a, x.id).toBeLessThanOrEqual(AYAHS[s - 1]);
    }
  });
});
