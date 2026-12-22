import { firstOfHijriMonth, hijriOf } from "@/lib/hijri";
import { CALENDAR_EVENTS, type CalendarEvent } from "@/content/months";

const DAY = 86_400_000;
/** Local-noon Date for the civil date shown by a UTC-noon Date (what firstOfHijriMonth returns). */
const localNoon = (utcNoon: Date) => new Date(utcNoon.getUTCFullYear(), utcNoon.getUTCMonth(), utcNoon.getUTCDate(), 12);

export interface GridDay { day: number; date: Date }
export interface MonthGrid { year: number; month: number; start: Date; length: number; days: GridDay[] }

/** Civil dates for every day of Hijri `month` of `year` (Umm al-Qura + the user's adjustment). */
export function hijriMonthGrid(year: number, month: number, now: Date, adjustment = 0): MonthGrid {
  const cur = hijriOf(now, adjustment);
  // Estimate the date near the target month so the ±40/400-day search in firstOfHijriMonth always covers it.
  const monthsAway = (year - cur.year) * 12 + (month - cur.month);
  const near = new Date(now.getTime() + (monthsAway * 29.53 - cur.day - 20) * DAY);
  const first = firstOfHijriMonth(year, month, near, adjustment);
  const nextY = month === 12 ? year + 1 : year, nextM = month === 12 ? 1 : month + 1;
  const next = firstOfHijriMonth(nextY, nextM, first, adjustment);
  const length = Math.round((next.getTime() - first.getTime()) / DAY);
  const start = localNoon(first);
  const days = Array.from({ length }, (_, i) => ({ day: i + 1, date: new Date(start.getFullYear(), start.getMonth(), start.getDate() + i, 12) }));
  return { year, month, start, length, days };
}

export interface Upcoming { event: CalendarEvent; date: Date; inDays: number; hijriYear: number }

/** The next `count` dated events from today (each event once, at its first day), searching up to ~400 days. */
export function upcomingHijriEvents(now: Date, adjustment = 0, count = 8, horizon = 400): Upcoming[] {
  const out: Upcoming[] = [];
  const seen = new Set<string>();
  for (let i = 0; i <= horizon && out.length < count; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, 12);
    const h = hijriOf(d, adjustment);
    for (const ev of CALENDAR_EVENTS) {
      // ranges: show the event while it is ongoing today, otherwise at its first day
      const inRange = h.month === ev.month && h.day >= ev.day && h.day <= (ev.toDay ?? ev.day);
      const isStart = h.month === ev.month && h.day === ev.day;
      if (!(isStart || (i === 0 && inRange))) continue;
      const k = `${ev.id}:${h.year}`;
      if (seen.has(k)) continue;
      seen.add(k);
      out.push({ event: ev, date: d, inDays: i, hijriYear: h.year });
    }
  }
  return out.slice(0, count);
}
