/**
 * Islamic date engine: conversion both ways, sunset-aware "Islamic now", calendar convention and a
 * user offset, plus a resolver that turns a schedule ("15 Sha'ban", "every Friday") into dated occurrences.
 *
 * Nothing here hard-codes a Gregorian date for any occasion: every date is computed from the Hijri calendar
 * on demand. The calendars come from the platform's Intl implementation (ICU):
 *   - "umalqura": the Umm al-Qura calendar of Saudi Arabia (an astronomical, *calculated* calendar)
 *   - "civil":    the tabular Islamic calendar (arithmetical; can differ from umalqura by a day or two)
 * Neither can know what a local moon-sighting committee will announce, so every function takes an `adjust`
 * (days, user-controlled) and the UI always labels dates as calculated/estimated.
 *
 * The Islamic day begins at sunset. `islamicNow` therefore moves to the next Hijri date once `maghrib` has passed.
 * All dates are handled as integer "serials" (days since 1970-01-01 of the civil calendar) to avoid timezone drift.
 */
import { HIJRI_MONTHS } from "./hijri";

export type Convention = "umalqura" | "civil";
export interface CalOpts { adjust?: number; convention?: Convention }
export interface Ymd { y: number; m: number; d: number }
export interface Hmd { y: number; m: number; d: number }

const DAY = 86_400_000;
const CAL: Record<Convention, string> = { umalqura: "islamic-umalqura", civil: "islamic-civil" };
const fmts = new Map<Convention, Intl.DateTimeFormat>();
function fmt(c: Convention) {
  let f = fmts.get(c);
  if (!f) { f = new Intl.DateTimeFormat(`en-u-ca-${CAL[c]}-nu-latn`, { day: "numeric", month: "numeric", year: "numeric", timeZone: "UTC" }); fmts.set(c, f); }
  return f;
}

export const serialOf = (c: Ymd): number => Math.floor(Date.UTC(c.y, c.m - 1, c.d) / DAY);
export function ymdOf(serial: number): Ymd { const dt = new Date(serial * DAY); return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate() }; }
/** Civil date as a UTC-noon Date, safe to format with timeZone "UTC". */
export const dateOfSerial = (serial: number): Date => new Date(serial * DAY + 12 * 3_600_000);
/** 0 = Sunday … 6 = Saturday, for the civil date of a serial. */
export const weekdayOf = (serial: number): number => new Date(serial * DAY).getUTCDay();

/** Hijri date of a civil serial (plus the user's moon-sighting offset). */
export function hijriOfSerial(serial: number, o: CalOpts = {}): Hmd {
  const parts = fmt(o.convention ?? "umalqura").formatToParts(new Date((serial + (o.adjust ?? 0)) * DAY + 12 * 3_600_000));
  const get = (t: string) => Number(parts.find((p) => p.type === t)!.value);
  return { y: get("year"), m: get("month"), d: get("day") };
}

/** Civil serial of a Hijri date, or null if that date does not exist (e.g. day 30 of a 29-day month). */
export function serialOfHijri(h: Hmd, o: CalOpts = {}): number | null {
  // 1 Muharram 1 AH ≈ 16 July 622 (civil, proleptic Gregorian here). The mean Hijri year is 354.367 days.
  const epoch = Math.floor(Date.UTC(622, 6, 16) / DAY);
  const est = Math.round(epoch + (h.y - 1) * 354.367 + (h.m - 1) * 29.5306 + (h.d - 1));
  for (let off = 0; off <= 45; off++) {
    for (const s of off === 0 ? [est] : [est - off, est + off]) {
      const x = hijriOfSerial(s, o);
      if (x.y === h.y && x.m === h.m && x.d === h.d) return s;
    }
  }
  return null;
}

/** Number of days (29 or 30) in a Hijri month. */
export function monthLength(y: number, m: number, o: CalOpts = {}): number {
  const a = serialOfHijri({ y, m, d: 1 }, o)!;
  const b = serialOfHijri(m === 12 ? { y: y + 1, m: 1, d: 1 } : { y, m: m + 1, d: 1 }, o)!;
  return b - a;
}

/** Civil date (Y-M-D) of a given instant in an IANA time zone; falls back to the device zone. */
export function civilInZone(now: Date, tz?: string): Ymd {
  let f: Intl.DateTimeFormat;
  try { f = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "numeric", day: "numeric" }); }
  catch { f = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "numeric", day: "numeric" }); }
  const p = f.formatToParts(now);
  const g = (t: string) => Number(p.find((x) => x.type === t)!.value);
  return { y: g("year"), m: g("month"), d: g("day") };
}

export interface IslamicNowOpts extends CalOpts {
  tz?: string;
  /** Today's Maghrib (sunset prayer) at the user's location. Without it the boundary falls back to 18:00 local. */
  maghrib?: Date | null;
  /** Today's Fajr; used only to tell "night" from "day" after midnight. */
  fajr?: Date | null;
}
export interface IslamicNow {
  /** Civil serial of the *Islamic* day now (already moved forward after sunset). */
  serial: number;
  hijri: Hmd;
  /** Hijri date as the civil calendar would show it right now (before the sunset shift). */
  civilSerial: number;
  afterSunset: boolean;
  /** Is it the night half (Maghrib → Fajr) of the current Islamic day? */
  part: "night" | "day";
  /** True when the sunset boundary came from a real Maghrib time rather than the 18:00 fallback. */
  sunsetKnown: boolean;
}

function hourInZone(now: Date, tz?: string): number {
  try {
    const p = new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(now);
    return Number(p.find((x) => x.type === "hour")!.value) + Number(p.find((x) => x.type === "minute")!.value) / 60;
  } catch { return now.getHours() + now.getMinutes() / 60; }
}

export function islamicNow(now: Date, o: IslamicNowOpts = {}): IslamicNow {
  const civilSerial = serialOf(civilInZone(now, o.tz));
  const sunsetKnown = !!o.maghrib;
  // Only compare against Maghrib when it is *today's* (same civil date); a stale one must not shift the day.
  const afterSunset = o.maghrib ? now.getTime() >= o.maghrib.getTime() : hourInZone(now, o.tz) >= 18;
  const serial = civilSerial + (afterSunset ? 1 : 0);
  const beforeFajr = !afterSunset && (o.fajr ? now.getTime() < o.fajr.getTime() : hourInZone(now, o.tz) < 5);
  return { serial, hijri: hijriOfSerial(serial, o), civilSerial, afterSunset, part: afterSunset || beforeFajr ? "night" : "day", sunsetKnown };
}

/* ───────────────────────────── Schedules and occurrences ───────────────────────────── */

export type Schedule =
  /** A Hijri day (or inclusive range of days) in one month, or in every month when `month` is "every". */
  | { type: "hijri"; month: number | "every"; day: number; toDay?: number }
  /** Weekdays of the Islamic day (0 = Sunday). The *night* of Friday is Thursday's evening. */
  | { type: "weekly"; weekdays: number[] };

export interface Occurrence {
  start: number; end: number;      // inclusive civil serials of the Islamic day(s)
  hYear: number; hMonth: number;   // Hijri year/month of `start` (weekly: of the day)
}

export function occurrencesBetween(s: Schedule, from: number, to: number, o: CalOpts = {}): Occurrence[] {
  const out: Occurrence[] = [];
  if (s.type === "weekly") {
    for (let d = from; d <= to; d++) if (s.weekdays.includes(weekdayOf(d))) { const h = hijriOfSerial(d, o); out.push({ start: d, end: d, hYear: h.y, hMonth: h.m }); }
    return out;
  }
  const y0 = hijriOfSerial(from, o).y - 1, y1 = hijriOfSerial(to, o).y + 1;
  const months = s.month === "every" ? Array.from({ length: 12 }, (_, i) => i + 1) : [s.month];
  for (let y = y0; y <= y1; y++) {
    for (const m of months) {
      const len = monthLength(y, m, o);
      const d0 = Math.min(s.day, len);
      const start = serialOfHijri({ y, m, d: d0 }, o);
      if (start == null) continue;
      const end = serialOfHijri({ y, m, d: Math.min(s.toDay ?? s.day, len) }, o) ?? start;
      if (end >= from && start <= to) out.push({ start, end, hYear: y, hMonth: m });
    }
  }
  return out.sort((a, b) => a.start - b.start);
}

export type PhaseKind = "tonight" | "today" | "ongoing" | "tomorrow" | "soon" | "later" | "past";
export interface Phase {
  kind: PhaseKind;
  /** Whole Islamic days until the occasion's first day begins (negative once begun). */
  days: number;
  /** True when the first night of the occasion starts at this evening's sunset. */
  nightBeginsAtSunset: boolean;
}

export type Emphasis = "night" | "day" | "both";

/** Where "now" stands relative to an occurrence. `soon` = within a week. */
export function phaseOf(occ: Occurrence, now: IslamicNow, emphasis: Emphasis = "both"): Phase {
  const days = occ.start - now.serial;
  const nightBeginsAtSunset = days === 1 && !now.afterSunset;
  if (now.serial > occ.end) return { kind: "past", days, nightBeginsAtSunset: false };
  if (now.serial >= occ.start) {
    if (now.serial === occ.start && occ.start === occ.end) {
      if (now.part === "night") return { kind: emphasis === "day" ? "today" : "tonight", days, nightBeginsAtSunset: false };
      return { kind: "today", days, nightBeginsAtSunset: false };
    }
    if (now.serial === occ.start && now.part === "night" && emphasis !== "day") return { kind: "tonight", days, nightBeginsAtSunset: false };
    return { kind: "ongoing", days, nightBeginsAtSunset: false };
  }
  if (days === 1) return { kind: "tomorrow", days, nightBeginsAtSunset };
  if (days <= 7) return { kind: "soon", days, nightBeginsAtSunset: false };
  return { kind: "later", days, nightBeginsAtSunset: false };
}

/** Month name with the Hijri year, e.g. "Rajab 1448". */
export const hijriLabel = (h: Hmd) => `${h.d} ${HIJRI_MONTHS[h.m - 1]} ${h.y} AH`;
