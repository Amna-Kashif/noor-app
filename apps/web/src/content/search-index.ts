import { ASMA } from "./asma";
import { ALL_DUAS } from "./duas";
import { HADITH_BOOKS } from "./hadith-index";
import { LESSONS } from "./lessons";
import { MONTHS } from "./months";
import { PROPHET_NAMES } from "./prophet-names";
import { SURAHS } from "@/client/tafseer-surahs";
import { pick, type Lang } from "@/i18n/pick";

// Same URL shape as client/tafseer-passages.passageHref, kept here so this module stays server-safe.
const passageHref = (surah: number, from: number, to?: number) => `/tafseer/${surah}/${to == null ? from : `${from}-${to}`}`;

export type SearchKind = "surah" | "tafseer" | "dua" | "story" | "name" | "prophet" | "hadith" | "calendar";
export interface SearchItem { id: string; kind: SearchKind; title: string; subtitle?: string; href: string; hay: string }

/** Lowercase, strip diacritics/punctuation so "Ibrahim", "ibraheem" style queries still match loosely. */
export const norm = (s: string) => s.normalize("NFKD").replace(/[̀-ًͯ-ٰٟ]/g, "").toLowerCase().replace(/[^a-z0-9؀-ۿ\s]/g, " ").replace(/\s+/g, " ").trim();

/** Everything searchable, in the active language. Sourced content is indexed by title/topic only — never rewritten. */
export function buildIndex(lang: Lang): SearchItem[] {
  const out: SearchItem[] = [];
  const add = (i: Omit<SearchItem, "hay"> & { extra?: string }) => out.push({ id: i.id, kind: i.kind, title: i.title, subtitle: i.subtitle, href: i.href, hay: norm(`${i.title} ${i.subtitle ?? ""} ${i.extra ?? ""}`) });
  for (const s of SURAHS) add({ id: `surah:${s.number}`, kind: "surah", title: `${s.number}. ${s.name}`, subtitle: s.meaning, href: `/tafseer/${s.number}`, extra: `surah ${s.number} ${s.place}` });
  for (const l of LESSONS) {
    const kw = l.keywords ? pick(l.keywords, lang) : [];
    add({ id: `lesson:${l.id}`, kind: "tafseer", title: `${SURAHS[l.surah - 1]?.name ?? l.surah} ${l.surah}:${l.from}${l.to > l.from ? `–${l.to}` : ""}`, subtitle: pick(l.why, lang).slice(0, 140), href: passageHref(l.surah, l.from, l.to), extra: `${l.topics.join(" ")} ${kw.join(" ")} ${(l.keywords?.en ?? []).join(" ")}` });
  }
  for (const d of ALL_DUAS) add({ id: `dua:${d.id}`, kind: "dua", title: d.title, subtitle: lang === "ur-Latn" ? d.whenUr : d.when, href: "/duas", extra: `${d.surah}:${d.from} ${d.when}` });
  for (const p of PROPHET_NAMES) add({ id: `prophet:${p.id}`, kind: "prophet", title: lang === "ur-Latn" ? p.urLatn : p.en, subtitle: pick(p.title, lang), href: `/stories/${p.storyId}`, extra: `${p.en} ${p.urLatn} ${p.arabic} ${pick(p.hook, lang)}` });
  for (const a of ASMA) add({ id: `name:${a.n}`, kind: "name", title: `${a.n}. ${a.translit}`, subtitle: lang === "ur-Latn" ? a.ur : a.en, href: "/asma-ul-husna", extra: `${a.arabic} ${a.en} ${a.ur}` });
  for (const book of ["bukhari", "muslim"] as const) for (const c of HADITH_BOOKS[book]) add({ id: `hadith:${book}:${c.n}`, kind: "hadith", title: c.name, subtitle: `${book === "bukhari" ? "Sahih al-Bukhari" : "Sahih Muslim"} · ${c.first}–${c.last}`, href: "/ahadees", extra: `${book} hadith ${c.first}` });
  for (const m of MONTHS) {
    add({ id: `month:${m.n}`, kind: "calendar", title: `${m.name} (${m.arabic})`, subtitle: pick(m.summary, lang), href: `/monthly-guidance?month=${m.n}`, extra: `${m.name} month hijri` });
    for (const e of m.entries) add({ id: `ev:${m.id}:${e.id}`, kind: "calendar", title: pick(e.title, lang), subtitle: m.name, href: `/monthly-guidance?month=${m.n}`, extra: pick(e.text, lang).slice(0, 200) });
  }
  return out;
}

/** All query words must appear (prefix or substring); title hits rank above text hits. */
export function searchIndex(index: SearchItem[], query: string, limit = 60): SearchItem[] {
  const words = norm(query).split(" ").filter(Boolean);
  if (!words.length) return [];
  const scored: [number, SearchItem][] = [];
  for (const it of index) {
    if (!words.every((w) => it.hay.includes(w))) continue;
    const title = norm(it.title);
    scored.push([words.reduce((n, w) => n + (title.startsWith(w) ? 3 : title.includes(w) ? 2 : 0), 0), it]);
  }
  return scored.sort((a, b) => b[0] - a[0]).slice(0, limit).map((x) => x[1]);
}
