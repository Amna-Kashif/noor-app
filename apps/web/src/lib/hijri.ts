/**
 * Hijri dates use the Umm al-Qura calendar via the platform Intl API
 * (`islamic-umalqura`). It is an astronomical *calculated* calendar: real
 * Ramadan start dates depend on local moon sighting and may differ by ±1–2
 * days, so every function accepts an `adjustment` (days) the user controls.
 */
export interface HijriDate { year: number; month: number; day: number; monthName: string }

export const HIJRI_MONTHS = [
  "Muharram", "Safar", "Rabiʿ al-awwal", "Rabiʿ al-thani", "Jumada al-awwal", "Jumada al-thani",
  "Rajab", "Shaʿban", "Ramadan", "Shawwal", "Dhu al-Qaʿdah", "Dhu al-Hijjah",
] as const;

const fmt = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", {
  day: "numeric", month: "numeric", year: "numeric", timeZone: "UTC",
});

/** Converts a civil date (y,m,d) to Hijri. Uses noon UTC to avoid DST/zone edges. */
export function toHijri(y: number, m: number, d: number, adjustment = 0): HijriDate {
  const base = Date.UTC(y, m - 1, d + adjustment, 12);
  const parts = fmt.formatToParts(new Date(base));
  const get = (t: string) => Number(parts.find((p) => p.type === t)!.value);
  const month = get("month");
  return { year: get("year"), month, day: get("day"), monthName: HIJRI_MONTHS[month - 1] };
}

export function hijriOf(date: Date, adjustment = 0): HijriDate {
  return toHijri(date.getFullYear(), date.getMonth() + 1, date.getDate(), adjustment);
}

/** Civil date (as UTC-noon Date) of the 1st of a given Hijri month, searched within ±40 days of `near`. */
export function firstOfHijriMonth(hYear: number, hMonth: number, near: Date, adjustment = 0): Date {
  for (let off = -40; off <= 400; off++) {
    const t = new Date(Date.UTC(near.getFullYear(), near.getMonth(), near.getDate() + off, 12));
    const h = toHijri(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate(), adjustment);
    if (h.year === hYear && h.month === hMonth && h.day === 1) return t;
  }
  throw new Error("Hijri month not found in search window");
}

export interface RamadanInfo {
  hijriYear: number;
  start: Date;          // civil date of 1 Ramadan (UTC noon)
  length: 29 | 30;
  end: Date;            // civil date of last day of Ramadan
  eid: Date;            // civil date of 1 Shawwal
  isRamadan: boolean;
  dayNumber: number | null;       // 1..30 while in Ramadan
  daysUntilStart: number | null;  // when before Ramadan
  daysUntilEid: number;           // 0 on Eid day, negative after
  lastTenFrom: Date;              // evening of the 20th begins the last ten nights
}

const DAY = 86_400_000;
const civilNoon = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), 12);

/** Info for the Ramadan relevant to `now`: the current one if in progress, else the next. */
export function ramadanInfo(now: Date, adjustment = 0): RamadanInfo {
  const h = hijriOf(now, adjustment);
  // If Ramadan of this Hijri year is already over (month > 9), look to next year.
  const targetYear = h.month > 9 ? h.year + 1 : h.year;
  const start = firstOfHijriMonth(targetYear, 9, now, adjustment);
  const eid = firstOfHijriMonth(targetYear, 10, start, adjustment);
  const length = Math.round((eid.getTime() - start.getTime()) / DAY) as 29 | 30;
  const end = new Date(eid.getTime() - DAY);
  const today = civilNoon(now);
  const isRamadan = today >= start.getTime() && today < eid.getTime();
  return {
    hijriYear: targetYear, start, length, end, eid, isRamadan,
    dayNumber: isRamadan ? Math.round((today - start.getTime()) / DAY) + 1 : null,
    daysUntilStart: today < start.getTime() ? Math.round((start.getTime() - today) / DAY) : null,
    daysUntilEid: Math.round((eid.getTime() - today) / DAY),
    lastTenFrom: new Date(start.getTime() + 20 * DAY),
  };
}

/** Odd nights of the last ten — Laylat al-Qadr is sought in these; no date is guaranteed. */
export function isOddLastTenNight(dayNumber: number, length: number): boolean {
  // The night *before* day N begins the evening of day N-1; scholars count nights 21,23,25,27,29.
  return dayNumber >= 21 && dayNumber <= length && dayNumber % 2 === 1;
}

export interface IslamicEvent { key: string; name: string; month: number; day: number; note?: string }
export const ISLAMIC_EVENTS: IslamicEvent[] = [
  { key: "new-year", name: "Islamic New Year", month: 1, day: 1 },
  { key: "ashura", name: "Day of Ashura", month: 1, day: 10, note: "Fasting on the 10th (with the 9th or 11th) is recommended." },
  { key: "mawlid", name: "Mawlid al-Nabi (observed by some)", month: 3, day: 12, note: "Observance varies among scholars." },
  { key: "isra", name: "Isra and Miʿraj (observed by some)", month: 7, day: 27, note: "Observance varies among scholars." },
  { key: "shaban-mid", name: "Mid-Shaʿban", month: 8, day: 15, note: "Observance varies among scholars." },
  { key: "ramadan", name: "First day of Ramadan", month: 9, day: 1 },
  { key: "qadr", name: "Odd nights of the last ten (seek Laylat al-Qadr)", month: 9, day: 27, note: "Sought in the odd nights; its exact night is not known." },
  { key: "eid-fitr", name: "Eid al-Fitr", month: 10, day: 1 },
  { key: "arafah", name: "Day of Arafah", month: 12, day: 9, note: "Fasting is recommended for those not performing Hajj." },
  { key: "eid-adha", name: "Eid al-Adha", month: 12, day: 10 },
];

/** Upcoming occurrences (civil dates) of Islamic events within the next `days` days. */
export function upcomingEvents(from: Date, days: number, adjustment = 0) {
  const out: { event: IslamicEvent; date: Date; inDays: number }[] = [];
  for (let i = 0; i <= days; i++) {
    const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + i, 12);
    const h = hijriOf(d, adjustment);
    for (const ev of ISLAMIC_EVENTS) {
      if (ev.month === h.month && ev.day === h.day) out.push({ event: ev, date: d, inDays: i });
    }
  }
  return out;
}
