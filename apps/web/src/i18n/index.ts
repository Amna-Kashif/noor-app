"use client";
import { useCallback } from "react";
import { useSettings } from "@/client/settings";
import { EN, UR_LATN } from "./dictionaries";
import type { TKey } from "./types";

/**
 * Localization architecture
 * - Add a language: create `i18n/<code>/*.ts` dictionaries (any subset of the English keys), import them in
 *   `dictionaries.ts`, and add one entry to LANGUAGES below. Missing keys fall back to English, never to a blank.
 * - Religious content (stories, tafseer notes, calendar guidance …) lives next to its data as `Localized<T>`
 *   objects and is picked with `pick()`; the Quranic Arabic is never part of a dictionary.
 */
import type { Lang } from "./pick";
export type { Lang } from "./pick";
export interface LanguageInfo {
  code: Lang; label: string; native: string;
  /** Roman Urdu religious text has been drafted but not yet reviewed by a qualified reader. */
  reviewed: boolean;
  dict: Record<string, Record<string, string | undefined>>;
}
export const LANGUAGES: LanguageInfo[] = [
  { code: "en", label: "English", native: "English", reviewed: true, dict: EN },
  { code: "ur-Latn", label: "Roman Urdu", native: "Roman Urdu", reviewed: false, dict: UR_LATN },
];
export const DEFAULT_LANG: Lang = "en";
export const isLang = (v: unknown): v is Lang => LANGUAGES.some((l) => l.code === v);
const byCode = (c: Lang) => LANGUAGES.find((l) => l.code === c) ?? LANGUAGES[0];

export type Vars = Record<string, string | number>;
const fill = (s: string, vars?: Vars) => (vars ? s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)) : s);

/** Look a key up in `lang`, falling back to English, then to the key itself (so a gap is visible, not blank). */
export function translate(lang: Lang, key: TKey, vars?: Vars): string {
  const [ns, k] = key.split(/\.(.+)/) as [string, string];
  const hit = byCode(lang).dict[ns]?.[k] ?? LANGUAGES[0].dict[ns]?.[k];
  return fill(hit ?? key, vars);
}
/** True when `lang` has its own text for the key (used by the coverage test). */
export const hasOwn = (lang: Lang, key: string) => { const [ns, k] = key.split(/\.(.+)/) as [string, string]; return byCode(lang).dict[ns]?.[k] !== undefined; };

export type { Localized } from "./pick";
/** Pick content in the active language, falling back to English. */
export { pick } from "./pick";

export function useLang(): Lang { const l = useSettings().language; return isLang(l) ? l : DEFAULT_LANG; }

/** `const { t, lang } = useT()` — t("nav.home"), t("goals.streak", { n: 3 }). */
export function useT() {
  const lang = useLang();
  const t = useCallback((key: TKey, vars?: Vars) => translate(lang, key, vars), [lang]);
  return { t, lang, reviewed: byCode(lang).reviewed };
}
export type { TKey };
