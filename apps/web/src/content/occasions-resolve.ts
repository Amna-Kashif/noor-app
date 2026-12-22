import {
  hijriOfSerial, occurrencesBetween, phaseOf, serialOfHijri,
  type CalOpts, type Hmd, type IslamicNow, type Occurrence, type Phase,
} from "@/lib/hijri-engine";
import { OCCASIONS, type Occasion } from "./occasions";

export interface Upcoming {
  occasion: Occasion;
  occ: Occurrence;
  phase: Phase;
  /** Hijri date of the first day. */
  hijriStart: Hmd;
  /** Key for the user's personal row: id + Hijri year. */
  key: string;
}

/** Everything the user's calendar says is current or coming, soonest first. Weekly/monthly items show only their next occurrence. */
export function upcomingOccasions(now: IslamicNow, o: CalOpts, withinDays = 400): Upcoming[] {
  const out: Upcoming[] = [];
  for (const occasion of OCCASIONS) {
    const list = occurrencesBetween(occasion.schedule, now.serial - 14, now.serial + withinDays, o);
    // the first occurrence that has not finished (an ongoing range counts)
    const next = list.find((x) => x.end >= now.serial);
    if (!next) continue;
    out.push({ occasion, occ: next, phase: phaseOf(next, now, occasion.emphasis), hijriStart: hijriOfSerial(next.start, o), key: `${occasion.id}:${next.hYear}` });
  }
  return out.sort((a, b) => a.occ.start - b.occ.start || a.occasion.id.localeCompare(b.occasion.id));
}

/** Occasions whose night or day is happening now (including an ongoing range such as the last ten nights). */
export const happeningNow = (list: Upcoming[]) => list.filter((u) => u.phase.kind === "tonight" || u.phase.kind === "today" || u.phase.kind === "ongoing");

export interface PersonalState { viewedAt?: string | null; dismissedAt?: string | null }

/** Occasions that should not interrupt the user: weekly and monthly habits. */
const QUIET = new Set(["white-days"]);
const isQuiet = (u: Upcoming) => u.occasion.kind === "weekly" || QUIET.has(u.occasion.id);

/**
 * The one occasion (if any) to show as a popup now.
 * - only occasions starting within `leadDays` (or already begun), never weekly/monthly ones;
 * - never one the user has already seen or dismissed for this Hijri year (a "remind me" is delivered separately);
 * - when two qualify, the one that is closest wins.
 */
export function popupCandidate(list: Upcoming[], state: (key: string) => PersonalState | undefined, leadDays: number): Upcoming | null {
  for (const u of list) {
    if (isQuiet(u)) continue;
    const k = u.phase.kind;
    const near = k === "tonight" || k === "today" || k === "ongoing" || u.phase.days <= leadDays;
    if (!near) continue;
    const s = state(u.key);
    if (s?.viewedAt || s?.dismissedAt) continue;
    return u;
  }
  return null;
}

/** Civil dates the user's calendar gives an occasion in a given Hijri year (for the calendar and tests). */
export function startOf(occasion: Occasion, hYear: number, o: CalOpts): number | null {
  if (occasion.schedule.type !== "hijri" || occasion.schedule.month === "every") return null;
  return serialOfHijri({ y: hYear, m: occasion.schedule.month, d: occasion.schedule.day }, o);
}
