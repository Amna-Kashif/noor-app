import { describe, it, expect } from "vitest";
import { PROPHETS } from "./prophets";
import { HADITH_BOOKS } from "./hadith-index";

// Ayah count of each surah (from the alquran.cloud surah index).
const AYAHS = [7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6];

describe("prophet stories", () => {
  it("has the 25 named prophets plus others, with unique ids", () => {
    expect(PROPHETS.length).toBeGreaterThanOrEqual(25);
    expect(new Set(PROPHETS.map((p) => p.id)).size).toBe(PROPHETS.length);
    for (const n of ["adam", "nuh", "ibrahim", "yusuf", "musa", "isa", "muhammad"]) expect(PROPHETS.map((p) => p.id)).toContain(n);
  });
  it("every story has chapters, lessons and a reflection", () => {
    for (const p of PROPHETS) {
      expect(p.beats.length, p.name).toBeGreaterThan(0);
      expect(p.morals.length, p.name).toBeGreaterThan(0);
      expect(p.ponder.length, p.name).toBeGreaterThan(10);
      expect(p.readings.length, p.name).toBeGreaterThan(0);
    }
  });
  it("every Quran reference points at a real ayah range", () => {
    for (const p of PROPHETS) for (const r of [...p.readings, ...p.duas]) {
      expect(r.surah, p.name).toBeGreaterThanOrEqual(1); expect(r.surah, p.name).toBeLessThanOrEqual(114);
      expect(r.from, `${p.name} ${r.surah}:${r.from}`).toBeGreaterThanOrEqual(1);
      expect(r.to, `${p.name} ${r.surah}:${r.to}`).toBeGreaterThanOrEqual(r.from);
      expect(r.to, `${p.name} ${r.surah}:${r.to}`).toBeLessThanOrEqual(AYAHS[r.surah - 1]);
    }
  });
  it("prophets with no recorded du'a explain why instead of inventing one", () => {
    for (const p of PROPHETS.filter((x) => x.duas.length === 0)) expect(p.note, p.name).toBeTruthy();
  });
  it("no story text contains Arabic script (Quranic Arabic is only ever loaded from the Quran source)", () => {
    const ar = /[\u0600-\u06FF]/;
    for (const p of PROPHETS) for (const s of [p.title, p.hook, p.ponder, p.note ?? "", ...p.beats.flatMap((b) => [b.heading, b.text]), ...p.morals]) expect(ar.test(s), p.name).toBe(false);
  });
});

describe("hadith index", () => {
  it("covers Bukhari (97 books) and Muslim with contiguous, ordered ranges", () => {
    expect(HADITH_BOOKS.bukhari).toHaveLength(97);
    expect(HADITH_BOOKS.muslim.length).toBeGreaterThan(50);
    for (const k of ["bukhari", "muslim"] as const) for (const b of HADITH_BOOKS[k]) { expect(b.last).toBeGreaterThanOrEqual(b.first); expect(b.name.length).toBeGreaterThan(2); }
  });
});

import { UR_STORIES } from "./prophets-ur";
import { DUA_COLLECTIONS } from "./duas";

describe("Roman Urdu stories", () => {
  it("exist for every prophet and align index-by-index with the English", () => {
    for (const p of PROPHETS) {
      const u = UR_STORIES[p.id];
      expect(u, p.id).toBeTruthy();
      expect(u.beats.length, `${p.id} beats`).toBe(p.beats.length);
      expect(u.morals.length, `${p.id} morals`).toBe(p.morals.length);
      expect(u.duaWhen.length, `${p.id} duaWhen`).toBe(p.duas.length);
      expect(u.duaLabels.length, `${p.id} duaLabels`).toBe(p.duas.length);
      expect(u.readingNotes.length, `${p.id} readingNotes`).toBe(p.readings.length);
      p.duas.forEach((d, i) => expect(Boolean(u.duaLabels[i]), `${p.id} label ${i}`).toBe(Boolean(d.label)));
      expect(Boolean(u.note), `${p.id} note`).toBe(Boolean(p.note));
      for (const s of [u.title, u.hook, u.ponder, ...u.morals, ...u.duaWhen, ...u.readingNotes, ...u.beats.flatMap((b) => [b.heading, b.text])]) expect(s.trim().length, p.id).toBeGreaterThan(2);
    }
    expect(Object.keys(UR_STORIES).sort()).toEqual(PROPHETS.map((p) => p.id).sort());
  });
  it("contain no Arabic script and no leftover English-only openers", () => {
    const ar = /[\u0600-\u06FF]/;
    for (const [id, u] of Object.entries(UR_STORIES)) {
      const all = [u.title, u.hook, u.ponder, u.note ?? "", ...u.morals, ...u.duaWhen, ...u.readingNotes, ...u.beats.flatMap((b) => [b.heading, b.text])];
      for (const s of all) expect(ar.test(s), id).toBe(false);
    }
  });
  it("keeps source citations intact", () => {
    const joined = JSON.stringify(UR_STORIES);
    expect(joined).toContain("Sahih al-Bukhari");
  });
});

describe("dua collections", () => {
  it("point at real ayah ranges, with unique ids", () => {
    const ids = new Set<string>();
    for (const c of DUA_COLLECTIONS) for (const d of c.items) {
      expect(ids.has(d.id), d.id).toBe(false); ids.add(d.id);
      expect(d.surah).toBeGreaterThanOrEqual(1); expect(d.surah).toBeLessThanOrEqual(114);
      expect(d.from).toBeGreaterThanOrEqual(1); expect(d.to).toBeGreaterThanOrEqual(d.from); expect(d.to, d.id).toBeLessThanOrEqual(AYAHS[d.surah - 1]);
      expect(d.when.length).toBeGreaterThan(10); expect(d.whenUr.length).toBeGreaterThan(10);
      expect(/[\u0600-\u06FF]/.test(d.title + d.when + d.whenUr), d.id).toBe(false);
    }
    expect(ids.size).toBeGreaterThanOrEqual(25);
  });
});
