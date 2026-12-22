import type { Localized } from "@/i18n";

/** One multiple-choice question. Every question needs a verifiable source for its answer. */
export interface QuizQ {
  id: string;
  q: Localized<string>;
  options: Localized<string[]>;
  /** index into options (identical order in every language) */
  answer: number;
  explanation: Localized<string>;
  /** e.g. "Quran 2:255", "Sahih Muslim 1163", "Aladhan Asma al-Husna dataset" */
  source: string;
}
