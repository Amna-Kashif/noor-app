"use client";
import { useEffect, useState } from "react";

/**
 * Tafsir text is published commentary served by the Quran.com API — nothing here is generated.
 * Each passage is fetched on demand for one ayah and kept in memory + localStorage-free session cache.
 */
export interface TafsirEdition { id: number; label: string; hint: string; lang: "en" | "ur" }
export const TAFSIRS: TafsirEdition[] = [
  { id: 817, label: "Tazkirul Quran — easy English (Maulana Wahiduddin Khan)", hint: "Short, modern and simple", lang: "en" },
  { id: 818, label: "تذکیر القرآن — آسان اردو (Maulana Wahiduddin Khan)", hint: "Short, modern and simple", lang: "ur" },
  { id: 169, label: "Ibn Kathir (Abridged) — English", hint: "Classical, with hadith and narrations", lang: "en" },
  { id: 168, label: "Ma'arif al-Qur'an — English (Mufti Muhammad Shafi)", hint: "Detailed, with lessons and rulings", lang: "en" },
  { id: 159, label: "بیان القرآن — اردو (Dr Israr Ahmad)", hint: "Urdu commentary", lang: "ur" },
];
export type Block = { kind: "h" | "p"; text: string };
export interface TafsirPassage { blocks: Block[]; from: number; to: number }

const cache = new Map<string, Promise<TafsirPassage>>();

/** Turn the API's HTML into plain blocks (no HTML is ever injected into the page). */
export function toBlocks(html: string): Block[] {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const out: Block[] = [];
  doc.body.querySelectorAll("h1,h2,h3,h4,p,li").forEach((el) => {
    const text = (el.textContent ?? "").replace(/\s+/g, " ").trim();
    if (!text) return;
    out.push({ kind: /^H\d$/.test(el.tagName) ? "h" : "p", text });
  });
  if (!out.length) { const t = (doc.body.textContent ?? "").replace(/\s+/g, " ").trim(); if (t) out.push({ kind: "p", text: t }); }
  return out;
}

export function loadTafsir(id: number, surah: number, ayah: number): Promise<TafsirPassage> {
  const key = `${id}:${surah}:${ayah}`;
  if (!cache.has(key)) {
    cache.set(key, (async () => {
      const r = await fetch(`https://api.quran.com/api/v4/tafsirs/${id}/by_ayah/${surah}:${ayah}`);
      if (!r.ok) throw new Error(`Tafsir source returned ${r.status}`);
      const j = (await r.json()) as { tafsir?: { text?: string; verses?: Record<string, unknown> } };
      const keys = Object.keys(j.tafsir?.verses ?? {}).map((k) => Number(k.split(":")[1])).filter((n) => Number.isFinite(n));
      return { blocks: toBlocks(j.tafsir?.text ?? ""), from: keys.length ? Math.min(...keys) : ayah, to: keys.length ? Math.max(...keys) : ayah };
    })().catch((e) => { cache.delete(key); throw e; }));
  }
  return cache.get(key)!;
}

export function useTafsir(id: number, surah: number, ayah: number | null) {
  const [state, set] = useState<{ key: string; data: TafsirPassage | null; error: string | null }>({ key: "", data: null, error: null });
  const [attempt, setAttempt] = useState(0);
  const key = ayah == null ? "" : `${id}:${surah}:${ayah}:${attempt}`;
  useEffect(() => {
    if (ayah == null) return;
    let live = true;
    loadTafsir(id, surah, ayah).then((data) => live && set({ key, data, error: null }))
      .catch(() => live && set({ key, data: null, error: navigator.onLine ? "Couldn't load the tafseer. Please try again." : "Tafseer needs an internet connection the first time you open it." }));
    return () => { live = false; };
  }, [id, surah, ayah, key]);
  const ready = ayah != null && state.key === key;
  return { data: ready ? state.data : null, error: ready ? state.error : null, loading: ayah != null && !ready, retry: () => setAttempt((a) => a + 1) };
}
