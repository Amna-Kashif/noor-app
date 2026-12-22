export interface Beat { heading: string; text: string }
/** A reference into the Quran: surah, first and last ayah (inclusive). */
export interface QRef { surah: number; from: number; to: number }
export interface DuaRef extends QRef { when: string; /** shown above the card, e.g. "Words of trust" when it is not a request */ label?: string }
/**
 * Roman Urdu version of a story. Every array is aligned by index with the English `Prophet`
 * (beats[i] ↔ beats[i], duaWhen[i] ↔ duas[i], readingNotes[i] ↔ readings[i], ...). Quranic text is never included.
 */
export interface UrStory {
  title: string;
  hook: string;
  beats: Beat[];
  morals: string[];
  ponder: string;
  note?: string;
  duaWhen: string[];
  /** null where the English dua has no `label` */
  duaLabels: (string | null)[];
  readingNotes: string[];
}
export interface Prophet {
  id: string;
  name: string;
  arabic: string;
  /** Short English title for the card */
  title: string;
  /** One gripping line to start the story */
  hook: string;
  beats: Beat[];
  morals: string[];
  /** A question to sit with after reading */
  ponder: string;
  /** Passages that tell the story in the Quran itself */
  readings: (QRef & { note: string })[];
  duas: DuaRef[];
  /** Honest note when the Quran says little, or when a detail comes from hadith */
  note?: string;
}
