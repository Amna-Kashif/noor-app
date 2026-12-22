import { prayerTimesFor, type PrayerConfig } from "@/lib/prayer";
import { islamicNow, type CalOpts } from "@/lib/hijri-engine";
import { upcomingOccasions } from "@/content/occasions-resolve";
import { translate, type Lang } from "@/i18n";
import type { Planned } from "./notify";

/**
 * Notifications for occasions the user chose "Remind me" on (pure and unit-tested; scheduling lives in notify.ts).
 * A reminder fires at the sunset that begins the occasion's first night (or at Fajr for day-only occasions), in the
 * user's language, computed from their own location, calendar convention and offset. It is only planned for
 * occasions the user explicitly asked to be reminded about.
 */
export function planOccasionReminders(
  now: Date, cfg: PrayerConfig, tz: string, opts: CalOpts, lang: Lang,
  reminders: { occasionKey: string; hijriYear: number }[], hours = 26,
): Planned[] {
  if (!reminders.length) return [];
  const out: Planned[] = [];
  const limit = now.getTime() + hours * 3_600_000;
  for (let d = 0; d <= 1; d++) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d, 12);
    const t = prayerTimesFor(day, cfg);
    // The Islamic date that starts at *this day's* Maghrib, and the one that is current after Fajr.
    const afterMaghrib = islamicNow(new Date(t.maghrib.getTime() + 60_000), { ...opts, tz, maghrib: t.maghrib, fajr: t.fajr });
    const afterFajr = islamicNow(new Date(t.fajr.getTime() + 60_000), { ...opts, tz, maghrib: t.maghrib, fajr: t.fajr });
    for (const [at, state, night] of [[t.maghrib, afterMaghrib, true], [t.fajr, afterFajr, false]] as const) {
      for (const u of upcomingOccasions(state, opts, 1)) {
        if (!reminders.some((r) => r.occasionKey === u.occasion.id && r.hijriYear === u.occ.hYear)) continue;
        const starts = u.occ.start === state.serial;
        if (!starts) continue;
        if (night && u.occasion.emphasis === "day") continue; // day-only occasions remind at Fajr
        if (!night && u.occasion.emphasis !== "day") continue; // night and night+day occasions remind once, at sunset
        const name = u.occasion.title[lang] ?? u.occasion.title.en;
        const when = translate(lang, night ? "occasions.notifWhenTonight" : "occasions.notifWhenToday");
        out.push({ at, title: translate(lang, "occasions.notifTitle", { name }), body: translate(lang, "occasions.notifBody", { name, when }), tag: `occasion-${u.key}-${night ? "n" : "d"}` });
      }
    }
  }
  const seen = new Set<string>();
  return out
    .filter((p) => p.at.getTime() > now.getTime() && p.at.getTime() <= limit && !Number.isNaN(p.at.getTime()))
    .filter((p) => (seen.has(p.tag) ? false : (seen.add(p.tag), true)))
    .sort((a, b) => a.at.getTime() - b.at.getTime());
}
