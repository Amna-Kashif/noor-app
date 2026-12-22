import type { Localized } from "@/i18n";
import type { QuizQ } from "./quiz-types";

/**
 * An EDITORIAL learning lesson attached to a Quran passage. It is NOT tafseer: it is a short, plain-language
 * summary written by Noor from the plain meaning of the ayahs. The Arabic, the translation and the scholarly
 * tafseer shown next to it always come from their named sources.
 */
export interface TafseerLesson {
  id: string;                 // e.g. "2-255"
  surah: number; from: number; to: number;
  /** topic tags (lowercase English ids such as "patience", "parents") used for search and filtering */
  topics: string[];
  /** extra search words per language */
  keywords?: Localized<string[]>;
  /** Why this passage matters */
  why: Localized<string>;
  /** What we can learn (2–4 bullets) */
  learn: Localized<string[]>;
  /** How to apply it in everyday life (2–3 bullets) */
  apply: Localized<string[]>;
  /** One reflection question */
  reflect: Localized<string>;
  /** Optional related passages, e.g. [{surah:3, from:200, to:200}] */
  related?: { surah: number; from: number; to: number }[];
  /** Optional short quiz (answer must follow plainly from the passage) */
  quiz?: QuizQ;
}
