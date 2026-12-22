import type { Localized } from "@/i18n";
import type { TKey } from "@/i18n/types";

/**
 * Spiritual seasons: routines that follow the Islamic year. Each one maps to ordinary Daily Goals
 * (habit goals the user can edit or delete), so nothing here is a ritual or carries a promised reward.
 */
export interface Season {
  id: string;
  name: TKey; description: TKey;
  /** Hijri months in which this season is "now" (empty = any time). */
  months: number[];
  goal: { title: Localized<string>; frequency: "daily" | "weekly" | "monthly"; target: number; unit: string };
  href: string;
}
const L = (en: string, ur: string): Localized<string> => ({ en, "ur-Latn": ur });

export const SEASONS: Season[] = [
  { id: "prep", name: "occasions.season_prep", description: "occasions.season_prep_d", months: [7, 8], href: "/monthly-guidance?month=8",
    goal: { title: L("Ramadan warm-up: voluntary fasts", "Ramzan ki tayyari: nafli roze"), frequency: "monthly", target: 2, unit: "fasts" } },
  { id: "ramadan", name: "occasions.season_ramadan", description: "occasions.season_ramadan_d", months: [9], href: "/planner",
    goal: { title: L("Read Quran every day of Ramadan", "Ramzan ke har din Quran parhein"), frequency: "daily", target: 1, unit: "juz" } },
  { id: "after", name: "occasions.season_after", description: "occasions.season_after_d", months: [10], href: "/islamic-occasions/six-shawwal",
    goal: { title: L("Six fasts of Shawwal", "Shawwal ke chhe roze"), frequency: "monthly", target: 6, unit: "fasts" } },
  { id: "hijjah", name: "occasions.season_hijjah", description: "occasions.season_hijjah_d", months: [11, 12], href: "/islamic-occasions/dhul-hijjah-ten",
    goal: { title: L("Daily dhikr in the first ten days of Dhul Hijjah", "Zul Hijjah ke pehle das dinon mein rozana zikr"), frequency: "daily", target: 1, unit: "sessions" } },
  { id: "muharram", name: "occasions.season_muharram", description: "occasions.season_muharram_d", months: [1], href: "/monthly-guidance?month=1",
    goal: { title: L("Weekly reflection in Muharram", "Muharram mein haftawar ghaur-o-fikr"), frequency: "weekly", target: 1, unit: "reflections" } },
  { id: "jumuah", name: "occasions.season_jumuah", description: "occasions.season_jumuah_d", months: [], href: "/islamic-occasions/jumuah",
    goal: { title: L("Prepare for Jumu'ah", "Jumu'a ki tayyari"), frequency: "weekly", target: 1, unit: "times" } },
  { id: "quran", name: "occasions.season_quran", description: "occasions.season_quran_d", months: [], href: "/khatam",
    goal: { title: L("Monthly Quran goal: 5 pages a day", "Mahana Quran hadaf: rozana 5 safhe"), frequency: "daily", target: 5, unit: "pages" } },
];
