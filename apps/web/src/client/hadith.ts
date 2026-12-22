"use client";
import { useEffect, useState } from "react";

/**
 * Hadith text comes from the open hadith-api project (jsDelivr CDN): Arabic, English and
 * (for Bukhari/Muslim) Urdu editions. Text is never generated or edited here. Chapters are
 * fetched on demand and cached in IndexedDB so previously opened chapters work offline.
 */
export type HadithBookKey = "nawawi" | "bukhari" | "muslim";
export const HADITH_SOURCES: Record<HadithBookKey, { title: string; arabic: string; blurb: string; langs: ("eng" | "urd")[]; grading: string }> = {
  nawawi: { title: "Forty Hadith of an-Nawawi", arabic: "الأربعون النووية", blurb: "42 foundational hadith compiled by Imam an-Nawawi — the best place to start.", langs: ["eng"], grading: "Each hadith names its collection at the end of the text." },
  bukhari: { title: "Sahih al-Bukhari", arabic: "صحيح البخاري", blurb: "The most authentic collection of hadith, in 97 books.", langs: ["eng", "urd"], grading: "Sahih — Bukhari's collection is accepted as authentic by the scholars of hadith." },
  muslim: { title: "Sahih Muslim", arabic: "صحيح مسلم", blurb: "The second most authentic collection, organised by subject.", langs: ["eng", "urd"], grading: "Sahih — Muslim's collection is accepted as authentic by the scholars of hadith." },
};

export interface HadithItem { number: number; arabic?: string; eng?: string; urd?: string; grades: string[] }
interface Raw { hadithnumber: number; arabicnumber?: number; text: string; grades?: { name: string; grade: string }[] }

const CDN = "https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions";

function idb(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open("noor-hadith", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("kv");
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
}
async function idbGet<T>(k: string): Promise<T | undefined> {
  const db = await idb();
  return new Promise((res, rej) => { const q = db.transaction("kv").objectStore("kv").get(k); q.onsuccess = () => res(q.result as T | undefined); q.onerror = () => rej(q.error); });
}
async function idbSet(k: string, v: unknown) {
  const db = await idb();
  return new Promise<void>((res, rej) => { const t = db.transaction("kv", "readwrite"); t.objectStore("kv").put(v, k); t.oncomplete = () => res(); t.onerror = () => rej(t.error); });
}

async function fetchRaw(lang: "ara" | "eng" | "urd", book: HadithBookKey, section: number): Promise<Raw[]> {
  const url = book === "nawawi" ? `${CDN}/${lang}-nawawi.min.json` : `${CDN}/${lang}-${book}/sections/${section}.min.json`;
  const r = await fetch(url);
  if (!r.ok) throw new Error(`Hadith source returned ${r.status}`);
  const j = (await r.json()) as { hadiths: Raw[] };
  return j.hadiths.filter((h) => h.text && h.text.trim());
}

/** Merge the editions by hadith number. Arabic/English are required; Urdu is optional. */
export async function loadHadith(book: HadithBookKey, section: number): Promise<HadithItem[]> {
  const key = `${book}:${section}`;
  const hit = await idbGet<HadithItem[]>(key).catch(() => undefined);
  if (hit?.length) return hit;
  const wantUrdu = HADITH_SOURCES[book].langs.includes("urd");
  const [ara, eng, urd] = await Promise.all([
    fetchRaw("ara", book, section), fetchRaw("eng", book, section),
    wantUrdu ? fetchRaw("urd", book, section).catch(() => []) : Promise.resolve([] as Raw[]),
  ]);
  const map = new Map<number, HadithItem>();
  const get = (n: number) => { if (!map.has(n)) map.set(n, { number: n, grades: [] }); return map.get(n)!; };
  ara.forEach((h) => { get(h.hadithnumber).arabic = h.text.trim(); });
  eng.forEach((h) => { const i = get(h.hadithnumber); i.eng = h.text.trim(); i.grades = (h.grades ?? []).map((g) => `${g.grade} (${g.name})`); });
  urd.forEach((h) => { get(h.hadithnumber).urd = h.text.trim(); });
  const items = [...map.values()].filter((i) => i.eng || i.arabic).sort((a, b) => a.number - b.number);
  if (items.length) await idbSet(key, items).catch(() => undefined);
  return items;
}

export function useHadith(book: HadithBookKey, section: number) {
  const [state, set] = useState<{ key: string; data: HadithItem[] | null; error: string | null }>({ key: "", data: null, error: null });
  const [attempt, setAttempt] = useState(0);
  const key = `${book}:${section}:${attempt}`;
  useEffect(() => {
    let live = true;
    loadHadith(book, section).then((data) => live && set({ key, data, error: null }))
      .catch(() => live && set({ key, data: null, error: navigator.onLine ? "Couldn't load this chapter. Please try again." : "You're offline and this chapter hasn't been opened before. Open it once while online to save it." }));
    return () => { live = false; };
  }, [book, section, key]);
  const ready = state.key === key;
  return { data: ready ? state.data : null, error: ready ? state.error : null, loading: !ready, retry: () => setAttempt((a) => a + 1) };
}
