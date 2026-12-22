/**
 * Retrieval for the Ask assistant. It only ever returns content that already lives in this app (verified du'as, adhkar,
 * month guidance, names of Allah, lessons). The model is given these as context and the UI shows them as real cards,
 * so any Arabic the user sees comes from the stored sources, never from the model.
 */
import { ADHKAR, type Dhikr } from "./adhkar";
import { ALL_DUAS, type DuaItem } from "./duas";
import { OCCASIONS } from "./occasions";
import { buildIndex, norm, searchIndex, type SearchItem } from "./search-index";

export type AskSource =
  | { kind: "quran-dua"; id: string; title: string; when: string; surah: number; from: number; to: number; href: string }
  | { kind: "dhikr"; id: string; title: string; arabic?: string; quran?: Dhikr["quran"]; transliteration?: string; translation: string; reference: string; grading: string; href: string }
  | { kind: "link"; id: string; title: string; subtitle?: string; href: string };

const STOP = new Set("a an the is are was were be to of for in on at and or but with about what how why when where who which can could should would do does did i me my we you your it this that these those please tell give want wanna know ask some any more dua duas supplication prayer say recite hai hain ka ki ke kya kaise kyun mein se ko ya aur par".split(" "));
// A few everyday synonyms, including Roman Urdu, so "safar" finds the travel du'a.
const SYN: Record<string, string[]> = {
  travel: ["journey", "safar", "traveling", "travelling"], journey: ["travel", "safar"], safar: ["travel", "journey"],
  sleep: ["sleeping", "neend", "bed", "night"], neend: ["sleep", "bed"], morning: ["subah", "dawn"], subah: ["morning"], evening: ["shaam"], shaam: ["evening"],
  food: ["eat", "eating", "meal", "khana"], khana: ["food", "eat", "meal"], eat: ["food", "meal"], anxiety: ["worry", "grief", "sorrow", "stress", "sad", "pareshani"], worry: ["anxiety", "grief", "sorrow"], stress: ["anxiety", "worry", "grief"],
  forgiveness: ["forgive", "repent", "istighfar", "maghfirat", "sins"], forgive: ["forgiveness", "repent", "sins"], sins: ["forgive", "forgiveness"], parents: ["mother", "father", "walidain"],
  protection: ["protect", "evil", "harm", "refuge", "shield"], protect: ["protection", "refuge"], rain: ["barish"], knowledge: ["learn", "ilm"], exam: ["knowledge", "ease", "study"],
  home: ["house", "enter", "leaving"], mosque: ["masjid"], wudu: ["ablution"], death: ["grave", "janazah", "dying"], sick: ["illness", "disease", "shifa", "ill", "healing"], illness: ["sick", "shifa", "healing"],
  rizq: ["provision", "wealth", "sustenance", "money"], provision: ["rizq", "sustenance"], children: ["kids", "child", "offspring", "family"], marriage: ["spouse", "wife", "husband", "nikah"],
};

const words = (q: string) => norm(q).split(" ").filter((w) => w.length > 1 && !STOP.has(w));
const expand = (ws: string[]) => [...new Set(ws.flatMap((w) => [w, ...(SYN[w] ?? [])]))];

const score = (hay: string, title: string, ws: string[]) => ws.reduce((n, w) => (hay.includes(w) ? n + 1 + (norm(title).includes(w) ? 2 : 0) : n), 0);

let linkIndex: SearchItem[] | null = null;

export function retrieve(question: string, limit = 5): AskSource[] {
  const ws = expand(words(question));
  if (!ws.length) return [];
  const scored: [number, AskSource][] = [];
  for (const d of ALL_DUAS as DuaItem[]) {
    const s = score(norm(`${d.title} ${d.when} ${d.whenUr}`), d.title, ws);
    if (s) scored.push([s, { kind: "quran-dua", id: d.id, title: d.title, when: d.when, surah: d.surah, from: d.from, to: d.to, href: "/duas" }]);
  }
  for (const a of ADHKAR) {
    const s = score(norm(`${a.title} ${a.translation} ${a.periods.join(" ")} ${a.reference}`), a.title, ws);
    if (s) scored.push([s + 0.5, { kind: "dhikr", id: a.id, title: a.title, arabic: a.arabic, quran: a.quran, transliteration: a.transliteration, translation: a.translation, reference: a.reference, grading: a.grading, href: "/adhkar" }]);
  }
  const top = scored.sort((a, b) => b[0] - a[0]).slice(0, limit).map((x) => x[1]);
  // Non-du'a pointers (calendar, names of Allah, tafseer, prophets) are added as links when there is room.
  if (top.length < limit) {
    linkIndex ??= buildIndex("en");
    const seen = new Set(top.map((t) => t.id));
    for (const it of searchIndex(linkIndex, ws.join(" "), 12)) {
      if (it.kind === "dua" || seen.has(it.id)) continue;
      top.push({ kind: "link", id: it.id, title: it.title, subtitle: it.subtitle, href: it.href });
      if (top.length >= limit) break;
    }
  }
  const occ = OCCASIONS.find((o) => ws.some((w) => norm(o.title.en).includes(w) && w.length > 3));
  if (occ && top.length < limit + 1) top.push({ kind: "link", id: `occ:${occ.id}`, title: occ.title.en, subtitle: occ.tagline.en, href: `/islamic-occasions/${occ.id}` });
  return top;
}

/** Plain-text context for the model: titles, situations, English translations and references. No Arabic. */
export function contextFor(sources: AskSource[]): string {
  const clean = (t?: string) => stripArabic(t ?? "").text;
  if (!sources.length) return "(No matching entries were found in the app's verified content.)";
  return sources.map((s, i) => {
    if (s.kind === "quran-dua") return `[${i + 1}] Quranic du'a "${s.title}" — Quran ${s.surah}:${s.from}${s.to > s.from ? `-${s.to}` : ""}. When: ${s.when}`;
    if (s.kind === "dhikr") return `[${i + 1}] Dhikr/du'a "${s.title}" — ${s.reference} (${s.grading}). Meaning: ${s.translation}`;
    return `[${i + 1}] App page "${clean(s.title)}"${s.subtitle ? ` — ${clean(s.subtitle)}` : ""}`;
  }).join("\n");
}

export const ARABIC_SCRIPT = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDF9\uFDFB-\uFDFF\uFE70-\uFEFF]+/g;
/** Guardrail: whatever the model writes, Arabic script is removed so scripture is never machine-generated. */
export function stripArabic(text: string): { text: string; removed: boolean } {
  const removed = new RegExp(ARABIC_SCRIPT.source).test(text);
  return { text: removed ? text.replace(ARABIC_SCRIPT, "").replace(/[ \t]{2,}/g, " ").replace(/\(\s*\)/g, "").trim() : text, removed };
}
