// Server-safe (no "use client"): content modules and API routes may import this.
export type Lang = "en" | "ur-Latn";
export type Localized<T> = { en: T } & Partial<Record<Exclude<Lang, "en">, T>>;
export const pick = <T,>(v: Localized<T>, lang: Lang): T => v[lang] ?? v.en;
