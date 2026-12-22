import type { Prophet, UrStory } from "./prophet-types";
import { UR_1 } from "./prophets-ur-1";
import { UR_2 } from "./prophets-ur-2";
import { UR_3 } from "./prophets-ur-3";
import { UR_4 } from "./prophets-ur-4";

/** Roman Urdu retellings, keyed by prophet id. Index-aligned with the English stories (checked by tests). */
export const UR_STORIES: Record<string, UrStory> = { ...UR_1, ...UR_2, ...UR_3, ...UR_4 };

export type StoryLang = "en" | "ur";

/** The prophet's text in the chosen language; Quran references/ids are shared, Quran text is loaded elsewhere. */
export function localize(p: Prophet, lang: StoryLang) {
  const u = lang === "ur" ? UR_STORIES[p.id] : undefined;
  return {
    title: u?.title ?? p.title, hook: u?.hook ?? p.hook, beats: u?.beats ?? p.beats, morals: u?.morals ?? p.morals,
    ponder: u?.ponder ?? p.ponder, note: u ? u.note : p.note,
    duaWhen: (i: number) => u?.duaWhen[i] ?? p.duas[i].when,
    duaLabel: (i: number) => (u ? u.duaLabels[i] : null) ?? p.duas[i].label ?? null,
    readingNote: (i: number) => u?.readingNotes[i] ?? p.readings[i].note,
  };
}
