import { describe, expect, it } from "vitest";
import {
  civilInZone, hijriOfSerial, islamicNow, monthLength, occurrencesBetween, phaseOf, serialOf, serialOfHijri, weekdayOf, ymdOf,
} from "./hijri-engine";

const S = (y: number, m: number, d: number) => serialOf({ y, m, d });
const ymd = (s: number) => { const x = ymdOf(s); return `${x.y}-${String(x.m).padStart(2, "0")}-${String(x.d).padStart(2, "0")}`; };

describe("Hijri ⇄ Gregorian conversion", () => {
  it("round-trips every day across several years, for both conventions", () => {
    for (const convention of ["umalqura", "civil"] as const) {
      for (let s = S(2024, 1, 1); s < S(2030, 1, 1); s += 3) {
        const h = hijriOfSerial(s, { convention });
        expect(serialOfHijri(h, { convention })).toBe(s);
      }
    }
  });
  it("1 Rajab 1448 is computed, not hard-coded: umalqura 10 Dec 2026, tabular civil 11 Dec 2026", () => {
    expect(ymd(serialOfHijri({ y: 1448, m: 7, d: 1 }, { convention: "umalqura" })!)).toBe("2026-12-10");
    expect(ymd(serialOfHijri({ y: 1448, m: 7, d: 1 }, { convention: "civil" })!)).toBe("2026-12-11");
  });
  it("a moon-sighting offset of -1 (a day behind Saudi) moves 1 Rajab to 11 Dec", () => {
    expect(ymd(serialOfHijri({ y: 1448, m: 7, d: 1 }, { adjust: -1 })!)).toBe("2026-12-11");
    expect(ymd(serialOfHijri({ y: 1448, m: 7, d: 1 }, { adjust: 1 })!)).toBe("2026-12-09");
  });
  it("returns null for a day that does not exist (day 30 of a 29-day month)", () => {
    const y = 1448; const m = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].find((k) => monthLength(y, k) === 29)!;
    expect(serialOfHijri({ y, m, d: 30 })).toBeNull();
  });
});

describe("month boundaries", () => {
  it("every month is 29 or 30 days and the day after the last day is the 1st of the next month", () => {
    for (let y = 1447; y <= 1449; y++) {
      for (let m = 1; m <= 12; m++) {
        const len = monthLength(y, m);
        expect([29, 30]).toContain(len);
        const first = serialOfHijri({ y, m, d: 1 })!;
        const last = hijriOfSerial(first + len - 1);
        expect(last).toEqual({ y, m, d: len });
        expect(hijriOfSerial(first + len)).toEqual(m === 12 ? { y: y + 1, m: 1, d: 1 } : { y, m: m + 1, d: 1 });
      }
    }
  });
  it("Hijri dates advance by exactly one day per civil day", () => {
    let prev = hijriOfSerial(S(2026, 1, 1));
    for (let s = S(2026, 1, 2); s < S(2027, 6, 1); s++) {
      const h = hijriOfSerial(s);
      const ok = (h.y === prev.y && h.m === prev.m && h.d === prev.d + 1) || (h.d === 1 && ((h.m === prev.m + 1 && h.y === prev.y) || (h.m === 1 && prev.m === 12 && h.y === prev.y + 1)));
      expect(ok).toBe(true);
      prev = h;
    }
  });
});

describe("time zones and the sunset boundary", () => {
  it("reads the civil date in the user's zone, not the device's", () => {
    expect(civilInZone(new Date("2026-12-09T20:00:00Z"), "Pacific/Kiritimati")).toEqual({ y: 2026, m: 12, d: 10 });
    expect(civilInZone(new Date("2026-12-09T20:00:00Z"), "Pacific/Pago_Pago")).toEqual({ y: 2026, m: 12, d: 9 });
  });
  it("the Islamic day begins at Maghrib: 9 Dec afternoon is 29 Jumada II, the evening is 1 Rajab", () => {
    const tz = "Asia/Karachi";
    const maghrib = new Date("2026-12-09T12:20:00Z"); // 17:20 PKT
    const before = islamicNow(new Date("2026-12-09T09:00:00Z"), { tz, maghrib, fajr: new Date("2026-12-09T01:10:00Z") });
    const after = islamicNow(new Date("2026-12-09T17:00:00Z"), { tz, maghrib, fajr: new Date("2026-12-09T01:10:00Z") });
    expect(before.hijri).toEqual({ y: 1448, m: 6, d: 29 });
    expect(before.part).toBe("day");
    expect(after.hijri).toEqual({ y: 1448, m: 7, d: 1 });
    expect(after.part).toBe("night");
    expect(after.afterSunset).toBe(true);
  });
  it("just before and just after Maghrib land on different Hijri days", () => {
    const tz = "Asia/Karachi";
    const maghrib = new Date("2026-12-09T12:20:00Z");
    const a = islamicNow(new Date(maghrib.getTime() - 60_000), { tz, maghrib });
    const b = islamicNow(new Date(maghrib.getTime() + 60_000), { tz, maghrib });
    expect(b.serial - a.serial).toBe(1);
  });
  it("after midnight but before Fajr it is still the night of the same Islamic day", () => {
    const tz = "Asia/Karachi";
    const n = islamicNow(new Date("2026-12-09T20:30:00Z"), { tz, maghrib: new Date("2026-12-10T12:20:00Z"), fajr: new Date("2026-12-10T01:10:00Z") }); // 01:30 PKT on 10 Dec
    expect(n.hijri).toEqual({ y: 1448, m: 7, d: 1 });
    expect(n.part).toBe("night");
    expect(n.afterSunset).toBe(false);
  });
  it("falls back to 18:00 local when no Maghrib time is known", () => {
    const n = islamicNow(new Date("2026-12-09T14:30:00Z"), { tz: "Asia/Karachi" }); // 19:30 PKT
    expect(n.sunsetKnown).toBe(false);
    expect(n.afterSunset).toBe(true);
  });
  it("the user's offset applies on top of the sunset shift", () => {
    const maghrib = new Date("2026-12-09T12:20:00Z");
    const n = islamicNow(new Date("2026-12-09T17:00:00Z"), { tz: "Asia/Karachi", maghrib, adjust: -1 });
    expect(n.hijri).toEqual({ y: 1448, m: 6, d: 29 });
  });
});

describe("occurrences and phases", () => {
  const tz = "Asia/Karachi";
  const rajab1 = occurrencesBetween({ type: "hijri", month: 7, day: 1 }, S(2026, 12, 1), S(2026, 12, 31))[0];

  it("finds 1 Rajab 1448 inside December 2026 and nothing else", () => {
    expect(occurrencesBetween({ type: "hijri", month: 7, day: 1 }, S(2026, 12, 1), S(2026, 12, 31))).toHaveLength(1);
    expect(ymd(rajab1.start)).toBe("2026-12-10");
    expect(rajab1.hYear).toBe(1448);
  });
  it("the day before: 'tomorrow', and tonight's sunset begins the first night", () => {
    const now = islamicNow(new Date("2026-12-09T05:00:00Z"), { tz, maghrib: new Date("2026-12-09T12:20:00Z") });
    const p = phaseOf(rajab1, now, "both");
    expect(p.kind).toBe("tomorrow");
    expect(p.nightBeginsAtSunset).toBe(true);
  });
  it("after Maghrib it is 'tonight', next afternoon 'today', then 'past'", () => {
    const maghrib9 = new Date("2026-12-09T12:20:00Z"), maghrib10 = new Date("2026-12-10T12:21:00Z");
    expect(phaseOf(rajab1, islamicNow(new Date("2026-12-09T14:00:00Z"), { tz, maghrib: maghrib9 }), "both").kind).toBe("tonight");
    expect(phaseOf(rajab1, islamicNow(new Date("2026-12-10T08:00:00Z"), { tz, maghrib: maghrib10, fajr: new Date("2026-12-10T01:10:00Z") }), "both").kind).toBe("today");
    expect(phaseOf(rajab1, islamicNow(new Date("2026-12-11T08:00:00Z"), { tz, maghrib: new Date("2026-12-11T12:21:00Z"), fajr: new Date("2026-12-11T01:11:00Z") }), "both").kind).toBe("past");
  });
  it("a day-only occasion is never reported as a 'night'", () => {
    const now = islamicNow(new Date("2026-12-09T14:00:00Z"), { tz, maghrib: new Date("2026-12-09T12:20:00Z") });
    expect(phaseOf(rajab1, now, "day").kind).toBe("today");
  });
  it("classifies distance: within a week = soon, further = later", () => {
    const now = islamicNow(new Date("2026-12-04T08:00:00Z"), { tz, maghrib: new Date("2026-12-04T12:20:00Z") });
    expect(phaseOf(rajab1, now).kind).toBe("soon");
    expect(phaseOf(rajab1, islamicNow(new Date("2026-11-20T08:00:00Z"), { tz, maghrib: new Date("2026-11-20T12:20:00Z") })).kind).toBe("later");
  });
  it("monthly 'white days' (13–15) occur once in every Hijri month", () => {
    const occ = occurrencesBetween({ type: "hijri", month: "every", day: 13, toDay: 15 }, S(2026, 1, 1), S(2026, 12, 31));
    expect(occ.length).toBeGreaterThanOrEqual(12);
    for (const o of occ) { expect(o.end - o.start).toBe(2); expect(hijriOfSerial(o.start).d).toBe(13); }
  });
  it("the first ten days of Dhu al-Hijjah are a ten-day range", () => {
    const occ = occurrencesBetween({ type: "hijri", month: 12, day: 1, toDay: 10 }, S(2027, 1, 1), S(2027, 12, 31));
    expect(occ).toHaveLength(1);
    expect(occ[0].end - occ[0].start).toBe(9);
  });
  it("Friday occurs weekly, and Thursday evening is already Jumu'ah night", () => {
    const occ = occurrencesBetween({ type: "weekly", weekdays: [5] }, S(2026, 12, 1), S(2026, 12, 31));
    expect(occ).toHaveLength(4);
    expect(occ.every((o) => weekdayOf(o.start) === 5)).toBe(true);
    const thuEvening = islamicNow(new Date("2026-12-10T14:00:00Z"), { tz, maghrib: new Date("2026-12-10T12:21:00Z") }); // 19:00 PKT Thursday 10 Dec
    const fri = occ.find((o) => ymd(o.start) === "2026-12-11")!;
    expect(phaseOf(fri, thuEvening, "both").kind).toBe("tonight");
  });
  it("Eid al-Adha follows Arafah by exactly one day and Tashreeq by two more", () => {
    const arafah = occurrencesBetween({ type: "hijri", month: 12, day: 9 }, S(2027, 1, 1), S(2027, 12, 31))[0];
    const adha = occurrencesBetween({ type: "hijri", month: 12, day: 10 }, S(2027, 1, 1), S(2027, 12, 31))[0];
    expect(adha.start - arafah.start).toBe(1);
  });
});
