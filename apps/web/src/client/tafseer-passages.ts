"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import type { Lang } from "@/i18n";
import type { TafseerLesson } from "@/content/lesson-types";
import { SURAHS, surahMeta, type SurahMeta } from "./tafseer-surahs";

/**
 * PASSAGE-WISE tafseer.
 *
 * Passages (groups of ayahs explained together) come from how the published tafseer editions on the
 * Quran.com API group their commentary — nothing here writes or generates tafseer text.
 *
 * What the live API returns for `/tafsirs/<id>/by_chapter/<surah>?per_page=300` (probed 2026-12):
 *  - 169 Ibn Kathir (Abridged), 168 Ma'arif, 159 Bayan ul Quran: one entry per ayah ("FIRST-KEY"): the entry of the
 *    first ayah of a passage carries the text, the following ayahs of that passage have an EMPTY text.
 *    e.g. 2:8 has text, 2:9 is empty → passage 2:8–9 (confirmed by `by_ayah/2:9` → verses {2:8, 2:9}).
 *    Al-Baqarah: 286 entries, 174 passages, max 5 ayahs. Ya-Sin: 21 passages. Al-Fatihah: 7 single-ayah passages.
 *  - 817/818 Tazkirul Quran: only one entry per passage keyed by the passage's LAST ayah ("LAST-KEY"):
 *    keys 2:1, 2:5, 2:7, 2:13 … → passages 1, 2–5, 6–7, 8–13 (confirmed by `by_ayah/2:3` → verses 2:2–2:5).
 *    Al-Baqarah: 138 passages (817) / 79 (818). Al-Ikhlas: one entry "112:4" → 1–4.
 *  - `by_ayah` responses carry `verses` (a map of every verse key in the passage); handled as an explicit range.
 * The passage STRUCTURE of a surah comes from 169 (falls back to 817 if 169 has no grouping or its source errors);
 * only if no edition groups the surah, ayahs are split into even groups of ≤ 5 and labelled "grouped by Noor".
 */

export const API = "https://api.quran.com/api/v4";
/** Editions used, in order, to decide the passage structure of a surah. */
export const STRUCTURE_EDITIONS = [169, 817] as const;
export const DEFAULT_EDITION = 169;
export const NOOR_GROUP_MAX = 5;

/** Attribution for the editions offered (names/authors as listed by Quran.com `/resources/tafsirs`). */
export const EDITION_INFO: Record<number, { name: string; author: string; lang: "en" | "ur" }> = {
  169: { name: "Tafsir Ibn Kathir (Abridged)", author: "Hafiz Ibn Kathir", lang: "en" },
  817: { name: "Tazkirul Quran", author: "Maulana Wahiduddin Khan", lang: "en" },
  818: { name: "Tazkir ul Quran (Urdu)", author: "Maulana Wahiduddin Khan", lang: "ur" },
  168: { name: "Ma'arif al-Qur'an", author: "Mufti Muhammad Shafi", lang: "en" },
  159: { name: "Bayan ul Quran (Urdu)", author: "Dr. Israr Ahmad", lang: "ur" },
};
export const editionName = (id: number) => EDITION_INFO[id]?.name ?? `Tafsir #${id}`;

/* ───────────────────────── keys & parsing ───────────────────────── */

export interface Range { from: number; to: number }

/** Learning-item key, e.g. "2:255-257" (always with a range, also for one ayah: "1:1-1"). */
export const passageKey = (surah: number, from: number, to: number) => `${surah}:${from}-${to}`;
/** duaFavorites key for a bookmarked passage. */
export const bookmarkKey = (surah: number, from: number, to: number) => `tafseer:${passageKey(surah, from, to)}`;
/** Route segment for a passage, e.g. "255-257". */
export const rangeSlug = (from: number, to: number) => `${from}-${to}`;
export const passageHref = (surah: number, from: number, to?: number) => `/tafseer/${surah}/${to == null ? from : rangeSlug(from, to)}`;
/** Human reference, e.g. "2:255–257" or "1:1". */
export const formatRef = (surah: number, from: number, to: number) => `${surah}:${from}${to > from ? `–${to}` : ""}`;

const int = (s: string) => (/^\d+$/.test(s) ? Number(s) : NaN);

/** "255-257" → {255,257}; "255" → {255,255, single:true}. Invalid or reversed → null. */
export function parseRangeSlug(s: string | undefined | null): (Range & { single: boolean }) | null {
  if (!s) return null;
  const m = decodeURIComponent(s).trim().split(/\s*[-–]\s*/);
  if (m.length === 1) { const n = int(m[0]); return n >= 1 ? { from: n, to: n, single: true } : null; }
  if (m.length !== 2) return null;
  const a = int(m[0]), b = int(m[1]);
  return a >= 1 && b >= a ? { from: a, to: b, single: false } : null;
}

/** "2:255-257" (or "2:255") → { surah, from, to }. */
export function parsePassageKey(k: string | undefined | null): ({ surah: number } & Range) | null {
  if (!k) return null;
  const i = k.indexOf(":");
  if (i < 1) return null;
  const surah = int(k.slice(0, i));
  const r = parseRangeSlug(k.slice(i + 1));
  if (!(surah >= 1 && surah <= 114) || !r) return null;
  return { surah, from: r.from, to: r.to };
}
export function parseBookmarkKey(k: string | undefined | null) {
  return k?.startsWith("tafseer:") ? parsePassageKey(k.slice(8)) : null;
}

/** "2:255" → { surah: 2, ayah: 255 } */
export function parseVerseKey(k: string): { surah: number; ayah: number } | null {
  const m = /^(\d+):(\d+)$/.exec(k.trim());
  return m ? { surah: Number(m[1]), ayah: Number(m[2]) } : null;
}

/** The `verses` field of an entry (map keyed by verse key, or a list of keys) → its ayah range. */
export function versesRange(verses: unknown): Range | null {
  if (!verses || typeof verses !== "object") return null;
  const keys = Array.isArray(verses) ? verses.map(String) : Object.keys(verses);
  const ayahs = keys.map((k) => parseVerseKey(k)?.ayah).filter((n): n is number => n != null && n >= 1);
  return ayahs.length ? { from: Math.min(...ayahs), to: Math.max(...ayahs) } : null;
}

/* ───────────────────────── grouping (pure) ───────────────────────── */

export interface RawEntry { verse_key?: string; text?: string | null; verses?: unknown }
/** A piece of commentary for ayahs from..to. `html` is the source's HTML ("" = the source has no text there). */
export interface Segment { from: number; to: number; html: string }
export type Convention = "range" | "last-key" | "first-key" | "per-verse" | "empty";

/** Turn raw API entries into ordered, de-duplicated segments (not yet guaranteed to tile — see tileSegments). */
export function groupEntries(entries: RawEntry[], total: number): { segments: Segment[]; convention: Convention } {
  type P = { ayah: number; html: string; range: Range | null };
  const byAyah = new Map<number, P>();
  for (const e of entries ?? []) {
    const k = parseVerseKey(String(e?.verse_key ?? ""));
    if (!k || k.ayah < 1 || k.ayah > total) continue;
    const html = (e.text ?? "").trim();
    const prev = byAyah.get(k.ayah);
    if (!prev || (!prev.html && html)) byAyah.set(k.ayah, { ayah: k.ayah, html, range: versesRange(e.verses) });
  }
  const list = [...byAyah.values()].sort((a, b) => a.ayah - b.ayah);
  if (!list.length || !list.some((p) => p.html)) return { segments: [], convention: "empty" };

  const merge = (segs: Segment[]) => segs.reduce<Segment[]>((out, s) => {
    const last = out[out.length - 1];
    if (last && s.html && last.html === s.html && s.from <= last.to + 1) last.to = Math.max(last.to, s.to);
    else out.push({ ...s });
    return out;
  }, []);

  if (list.some((p) => p.range)) {
    const segs = list.filter((p) => p.html).map((p) => ({ from: p.range?.from ?? p.ayah, to: p.range?.to ?? p.ayah, html: p.html }));
    return { segments: merge(segs), convention: "range" };
  }

  const dense = list.length >= Math.ceil(total * 0.9);
  if (!dense) {
    // LAST-KEY: each entry closes a passage that started after the previous key.
    let prev = 0;
    const segs = list.map((p) => { const s = { from: prev + 1, to: p.ayah, html: p.html }; prev = p.ayah; return s; });
    return { segments: merge(segs), convention: "last-key" };
  }
  if (list.every((p) => p.html)) {
    return { segments: merge(list.map((p) => ({ from: p.ayah, to: p.ayah, html: p.html }))), convention: "per-verse" };
  }
  // FIRST-KEY: an entry with text opens a passage; empty entries (and missing ayahs) belong to the open passage.
  const segs: Segment[] = [];
  let pendingFrom: number | null = null;
  for (const p of list) {
    const last = segs[segs.length - 1];
    if (p.html) {
      if (last && last.html === p.html) { last.to = p.ayah; continue; }
      const from = pendingFrom ?? p.ayah;
      if (last) last.to = Math.max(last.to, from - 1);
      segs.push({ from, to: p.ayah, html: p.html });
      pendingFrom = null;
    } else if (last) last.to = p.ayah;
    else pendingFrom ??= p.ayah;
  }
  if (segs.length) segs[segs.length - 1].to = Math.max(segs[segs.length - 1].to, total);
  return { segments: segs, convention: "first-key" };
}

/** Make segments tile 1..total exactly: clamp, sort, drop duplicates/overlaps, fill gaps with empty segments. */
export function tileSegments(segs: Segment[], total: number): Segment[] {
  const clamp = (n: number) => Math.max(1, Math.min(total, Math.floor(n)));
  const sorted = segs
    .filter((s) => Number.isFinite(s.from) && Number.isFinite(s.to))
    .map((s) => ({ from: clamp(s.from), to: clamp(s.to), html: s.html ?? "" }))
    .filter((s) => s.from <= s.to)
    .sort((a, b) => a.from - b.from || b.to - a.to);
  const out: Segment[] = [];
  let end = 0;
  for (const s of sorted) {
    const from = Math.max(s.from, end + 1);
    if (from > s.to) continue; // fully covered by an earlier segment
    if (from > end + 1) out.push({ from: end + 1, to: from - 1, html: "" });
    out.push({ from, to: s.to, html: s.html });
    end = s.to;
  }
  if (total >= 1 && end < total) out.push({ from: end + 1, to: total, html: "" });
  return out;
}

/** Split from..to into ⌈n/max⌉ near-equal groups (sizes differ by at most one, larger groups first). */
export function fixedGroups(total: number, max = NOOR_GROUP_MAX, start = 1): Range[] {
  if (total < 1) return [];
  const n = Math.ceil(total / max), base = Math.floor(total / n), extra = total % n;
  const out: Range[] = [];
  let from = start;
  for (let i = 0; i < n; i++) { const size = base + (i < extra ? 1 : 0); out.push({ from, to: from + size - 1 }); from += size; }
  return out;
}

export type Grouping = "source" | "noor";
/** Segments → reading passages. Uses the source's own grouping when it has any; otherwise even groups by Noor. */
export function passagesFromSegments(segments: Segment[], total: number): { passages: Range[]; grouping: Grouping } {
  const tiled = tileSegments(segments, total);
  const hasText = tiled.some((s) => s.html);
  const grouped = tiled.some((s) => s.html && s.to > s.from) || total <= 7;
  if (!hasText || !grouped) return { passages: fixedGroups(total), grouping: "noor" };
  // A long stretch the source has no text for is split into readable groups (still tiling exactly).
  const passages = tiled.flatMap((s) => (!s.html && s.to - s.from + 1 > 7 ? fixedGroups(s.to - s.from + 1, NOOR_GROUP_MAX, s.from) : [{ from: s.from, to: s.to }]));
  return { passages, grouping: "source" };
}

/** Raw API entries → tiled passages. */
export function buildPassages(entries: RawEntry[], total: number) {
  const g = groupEntries(entries, total);
  return { ...passagesFromSegments(g.segments, total), convention: g.convention };
}

/** True when the ranges are sorted and cover 1..total with no gap and no overlap. */
export function tilesExactly(ranges: Range[], total: number): boolean {
  let end = 0;
  for (const r of ranges) { if (r.from !== end + 1 || r.to < r.from) return false; end = r.to; }
  return end === total;
}

/** Segments with text overlapping from..to (an edition may explain a wider stretch than the passage). */
export const segmentsFor = (segs: Segment[], from: number, to: number) => segs.filter((s) => s.html && s.from <= to && s.to >= from);
export const findPassageIndex = (passages: Range[], ayah: number) => passages.findIndex((p) => p.from <= ayah && p.to >= ayah);

/* ───────────────────────── search & progress (pure) ───────────────────────── */

/** "2", "2:255", "2 255", "2:255-257" → a reference (validated against the surah's ayah count). */
export function parseRefQuery(q: string): { surah: number; from?: number; to?: number } | null {
  const m = /^\s*(\d{1,3})(?:\s*[:.\s]\s*(\d{1,3})(?:\s*[-–]\s*(\d{1,3}))?)?\s*$/.exec(q);
  if (!m) return null;
  const surah = Number(m[1]);
  const meta = surahMeta(surah);
  if (!meta) return null;
  if (!m[2]) return { surah };
  const from = Number(m[2]), to = m[3] ? Number(m[3]) : from;
  if (from < 1 || to < from || to > meta.ayahs) return null;
  return { surah, from, to };
}

/** Lower-case, accents and punctuation stripped: "Ya-Sin" → "yasin", "Al-Baqarah" → "albaqarah". */
export const compact = (s: string) => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");

export function matchSurahs(q: string, list: SurahMeta[] = SURAHS): SurahMeta[] {
  const t = q.trim();
  if (!t) return list;
  if (/^\d+$/.test(t)) return list.filter((s) => s.number === Number(t));
  const c = compact(t);
  if (!c) return list;
  const strip = (s: string) => compact(s).replace(/^(al|an|ar|as|ash|at|ad|adh|az)(?=[a-z]{3})/, "");
  return list.filter((s) => compact(s.name).includes(c) || strip(s.name).includes(strip(t) || c) || compact(s.meaning).includes(c));
}

/** All topic tags used by the lessons, sorted. */
export const lessonTopics = (lessons: TafseerLesson[]) => [...new Set(lessons.flatMap((l) => l.topics))].sort();

/** Search editorial lessons by topic tag, keyword (any language) or words in their text. Best matches first. */
export function searchLessons(lessons: TafseerLesson[], q: string, lang: Lang): TafseerLesson[] {
  const words = q.toLowerCase().split(/\s+/).map((w) => w.trim()).filter((w) => w.length >= 2);
  if (!words.length) return [];
  const scored = lessons.map((l) => {
    const kw = [...(l.keywords?.en ?? []), ...((lang !== "en" && l.keywords?.[lang]) || [])].map((k) => k.toLowerCase());
    const body = [l.why, l.reflect].flatMap((v) => [v.en, v[lang] ?? ""]).concat([l.learn, l.apply].flatMap((v) => [...v.en, ...(v[lang] ?? [])])).join(" ").toLowerCase();
    let score = 0;
    for (const w of words) {
      if (l.topics.some((tp) => tp.toLowerCase() === w)) score += 5;
      else if (l.topics.some((tp) => tp.toLowerCase().startsWith(w))) score += 3;
      else if (kw.some((k) => k.includes(w))) score += 3;
      else if (body.includes(w)) score += 1;
      else return { l, score: 0 };
    }
    return { l, score };
  });
  return scored.filter((s) => s.score > 0).sort((a, b) => b.score - a.score || a.l.surah - b.l.surah || a.l.from - b.l.from).map((s) => s.l);
}

/** Stable small hash (FNV-1a) → deterministic daily picks. */
export function hashString(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return h >>> 0;
}
export function dailyPick<T>(items: readonly T[], day: string): T | undefined {
  return items.length ? items[hashString(`tafseer:${day}`) % items.length] : undefined;
}
/** Well-known surahs used for the daily passage when no editorial lesson exists yet. */
export const DAILY_SURAHS = [1, 112, 113, 114, 103, 93, 94, 36, 67, 55, 18, 97, 108, 110, 2] as const;

/** Learned learning-item keys → parsed ranges. */
export function learnedRanges(keys: Iterable<string>) {
  const out: ({ surah: number } & Range)[] = [];
  for (const k of keys) { const p = parsePassageKey(k); if (p) out.push(p); }
  return out;
}
export function countBySurah(keys: Iterable<string>): Map<number, number> {
  const m = new Map<number, number>();
  for (const r of learnedRanges(keys)) m.set(r.surah, (m.get(r.surah) ?? 0) + 1);
  return m;
}
export const overlapsLearned = (ranges: ({ surah: number } & Range)[], surah: number, from: number, to: number) =>
  ranges.some((r) => r.surah === surah && r.from <= to && r.to >= from);

/** First not-yet-learned passage after ayah `after` (wrapping to the start of the surah). */
export function nextUnlearned(passages: Range[], surah: number, learned: Set<string>, after = 0): Range | undefined {
  const open = (p: Range) => !learned.has(passageKey(surah, p.from, p.to));
  return passages.find((p) => p.from > after && open(p)) ?? passages.find(open);
}

export type SessionTarget = { kind: "lesson"; surah: number; ayah: number } | { kind: "continue"; surah: number; after: number } | { kind: "start"; surah: number; ayah: number };
/** "5-minute session": next unlearned passage that has an editorial lesson, else continue in the last surah. */
export function pickSession(lessons: TafseerLesson[], learnedKeys: string[], lastKey?: string | null): SessionTarget {
  const ranges = learnedRanges(learnedKeys);
  const sorted = [...lessons].sort((a, b) => a.surah - b.surah || a.from - b.from);
  const lesson = sorted.find((l) => !overlapsLearned(ranges, l.surah, l.from, l.to));
  if (lesson) return { kind: "lesson", surah: lesson.surah, ayah: lesson.from };
  const last = parsePassageKey(lastKey);
  if (last) return { kind: "continue", surah: last.surah, after: last.from - 1 };
  return { kind: "start", surah: 1, ayah: 1 };
}

/** Whole ayahs (never cut mid-ayah) that fit in a share card. Always at least the first ayah. */
export function shareSlice<T extends { text: string }>(ayahs: T[], maxChars = 520): T[] {
  const out: T[] = [];
  let n = 0;
  for (const a of ayahs) { if (out.length && n + a.text.length > maxChars) break; out.push(a); n += a.text.length + 1; }
  return out;
}

/* ───────────────────────── loading & caching ───────────────────────── */

export interface PassageList { surah: number; total: number; passages: Range[]; grouping: Grouping; sourceId: number | null; cached?: boolean }

class HttpError extends Error { constructor(public status: number) { super(`Tafseer source returned ${status}`); } }

async function fetchEntries(id: number, surah: number): Promise<RawEntry[]> {
  const out: RawEntry[] = [];
  let page = 1;
  for (let guard = 0; guard < 10; guard++) {
    const r = await fetch(`${API}/tafsirs/${id}/by_chapter/${surah}?per_page=300&page=${page}`);
    if (!r.ok) throw new HttpError(r.status);
    const j = (await r.json()) as { tafsirs?: RawEntry[]; pagination?: { next_page?: number | null } };
    out.push(...(j.tafsirs ?? []));
    const next = j.pagination?.next_page;
    if (!next || next === page) break;
    page = next;
  }
  return out;
}

const segCache = new Map<string, Promise<Segment[]>>();
/** All commentary of one edition for a surah, tiled over 1..N (memory cache; text needs internet). */
export function loadSegments(id: number, surah: number): Promise<Segment[]> {
  const key = `${id}:${surah}`;
  if (!segCache.has(key)) {
    segCache.set(key, (async () => {
      const total = surahMeta(surah)?.ayahs;
      if (!total) throw new Error("Unknown surah");
      return tileSegments(groupEntries(await fetchEntries(id, surah), total).segments, total);
    })().catch((e) => { segCache.delete(key); throw e; }));
  }
  return segCache.get(key)!;
}

const STORE_KEY = (surah: number) => `noor:tafseer:passages:v1:${surah}`;
function readStored(surah: number): PassageList | null {
  try {
    const v = JSON.parse(localStorage.getItem(STORE_KEY(surah)) ?? "null") as PassageList | null;
    return v && v.surah === surah && tilesExactly(v.passages, v.total) && v.total === surahMeta(surah)?.ayahs ? v : null;
  } catch { return null; }
}
function store(list: PassageList) { try { localStorage.setItem(STORE_KEY(list.surah), JSON.stringify({ ...list, cached: undefined })); } catch { /* quota: memory only */ } }

const listCache = new Map<number, Promise<PassageList>>();
/**
 * Passage structure for a surah. The structure (ranges only) is kept in localStorage so the list and keys
 * stay stable and work offline after the first visit; tafseer TEXT is always loaded live.
 */
export function loadPassages(surah: number): Promise<PassageList> {
  if (!listCache.has(surah)) {
    listCache.set(surah, (async (): Promise<PassageList> => {
      const total = surahMeta(surah)?.ayahs;
      if (!total) throw new Error("Unknown surah");
      const stored = readStored(surah);
      if (stored) return { ...stored, cached: true };
      let reached = false;
      for (const id of STRUCTURE_EDITIONS) {
        try {
          const r = passagesFromSegments(await loadSegments(id, surah), total);
          reached = true;
          if (r.grouping === "source") { const list: PassageList = { surah, total, passages: r.passages, grouping: "source", sourceId: id }; store(list); return list; }
        } catch (e) {
          if (!(e instanceof HttpError)) throw e; // offline / network: don't switch editions (keys must stay stable)
        }
      }
      if (!reached) throw new Error("No tafseer source responded");
      const list: PassageList = { surah, total, passages: fixedGroups(total), grouping: "noor", sourceId: null };
      store(list);
      return list;
    })().catch((e) => { listCache.delete(surah); throw e; }));
  }
  return listCache.get(surah)!;
}

/* ───────────────────────── hooks ───────────────────────── */

export type LoadError = "offline" | "error";
const errOf = (): LoadError => (typeof navigator !== "undefined" && !navigator.onLine ? "offline" : "error");

export function usePassages(surah: number | null) {
  const [state, set] = useState<{ key: string; data: PassageList | null; error: LoadError | null }>({ key: "", data: null, error: null });
  const [attempt, setAttempt] = useState(0);
  const key = surah == null ? "" : `${surah}#${attempt}`;
  useEffect(() => {
    if (surah == null) return;
    let live = true;
    loadPassages(surah).then((data) => live && set({ key, data, error: null })).catch(() => live && set({ key, data: null, error: errOf() }));
    return () => { live = false; };
  }, [surah, key]);
  const ready = surah != null && state.key === key;
  return { data: ready ? state.data : null, error: ready ? state.error : null, loading: surah != null && !ready, retry: () => setAttempt((a) => a + 1) };
}

export function useSegments(id: number, surah: number | null) {
  const [state, set] = useState<{ key: string; data: Segment[] | null; error: LoadError | null }>({ key: "", data: null, error: null });
  const [attempt, setAttempt] = useState(0);
  const key = surah == null ? "" : `${id}:${surah}#${attempt}`;
  useEffect(() => {
    if (surah == null) return;
    let live = true;
    loadSegments(id, surah).then((data) => live && set({ key, data, error: null })).catch(() => live && set({ key, data: null, error: errOf() }));
    return () => { live = false; };
  }, [id, surah, key]);
  const ready = surah != null && state.key === key;
  return { data: ready ? state.data : null, error: ready ? state.error : null, loading: surah != null && !ready, retry: () => setAttempt((a) => a + 1) };
}

const subOnline = (l: () => void) => { window.addEventListener("online", l); window.addEventListener("offline", l); return () => { window.removeEventListener("online", l); window.removeEventListener("offline", l); }; };
/** Live navigator.onLine (true during SSR). */
export function useOnline() { return useSyncExternalStore(subOnline, () => navigator.onLine, () => true); }

const EDITION_KEY = "noor:tafseer:edition";
export function readEditionPref(valid: number[]): number {
  try { const v = Number(localStorage.getItem(EDITION_KEY)); return valid.includes(v) ? v : DEFAULT_EDITION; } catch { return DEFAULT_EDITION; }
}
export function writeEditionPref(id: number) { try { localStorage.setItem(EDITION_KEY, String(id)); } catch { /* ignore */ } }
