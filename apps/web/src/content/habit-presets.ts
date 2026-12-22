import type { Frequency } from "@/lib/habits";
import type { TKey } from "@/i18n/types";

/** Suggested goals. Titles are shown in the user's language via the i18n key; a saved goal stores its presetKey. */
export interface HabitPreset { key: string; titleKey: TKey; frequency: Frequency; target: number; unit: string; href: string; interest?: string; recommended?: boolean }

export const HABIT_PRESETS: HabitPreset[] = [
  { key: "quran", titleKey: "goals.p_quran", frequency: "daily", target: 1, unit: "times", href: "/quran", interest: "quran", recommended: true },
  { key: "tafseer", titleKey: "goals.p_tafseer", frequency: "daily", target: 1, unit: "times", href: "/tafseer", interest: "tafseer" },
  { key: "name", titleKey: "goals.p_name", frequency: "daily", target: 1, unit: "times", href: "/asma-ul-husna", interest: "names" },
  { key: "prophet", titleKey: "goals.p_prophet", frequency: "daily", target: 1, unit: "times", href: "/stories/learn", interest: "prophets" },
  { key: "azkarMorning", titleKey: "goals.p_azkarMorning", frequency: "daily", target: 1, unit: "times", href: "/adhkar", recommended: true },
  { key: "azkarEvening", titleKey: "goals.p_azkarEvening", frequency: "daily", target: 1, unit: "times", href: "/adhkar", recommended: true },
  { key: "salah", titleKey: "goals.p_salah", frequency: "daily", target: 5, unit: "prayers", href: "/namaz", recommended: true },
  { key: "hadith", titleKey: "goals.p_hadith", frequency: "daily", target: 1, unit: "times", href: "/ahadees", interest: "hadith" },
  { key: "dua", titleKey: "goals.p_dua", frequency: "daily", target: 1, unit: "times", href: "/duas", interest: "duas" },
  { key: "charity", titleKey: "goals.p_charity", frequency: "daily", target: 1, unit: "times", href: "/charity", interest: "charity" },
  { key: "reflect", titleKey: "goals.p_reflect", frequency: "daily", target: 1, unit: "times", href: "/my-journey", interest: "journal" },
  { key: "memorize", titleKey: "goals.p_memorize", frequency: "daily", target: 1, unit: "times", href: "/memorize" },
  { key: "gratitude", titleKey: "goals.p_gratitude", frequency: "daily", target: 1, unit: "times", href: "/my-journey", interest: "journal" },
];
export const presetByKey = (k: string | null | undefined) => HABIT_PRESETS.find((p) => p.key === k);

/** Interest ids offered during onboarding (also used to personalise the daily learning). */
export const INTERESTS = ["quran", "tafseer", "names", "prophets", "hadith", "duas", "journal", "charity"] as const;
export type Interest = (typeof INTERESTS)[number];
