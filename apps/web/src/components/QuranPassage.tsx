"use client";
import { ARABIC, ROMAN_URDU, TRANSLITERATION, useEdition, type QSurah } from "@/client/quran";
import { Skeleton } from "@/components/ui";

const EN = "en.sahih";

function slice(d: QSurah[] | null, surah: number, from: number, to: number) {
  return d?.[surah - 1]?.ayahs.filter((a) => a.numberInSurah >= from && a.numberInSurah <= to) ?? null;
}

/** Shows ayahs straight from the Quran text sources: Arabic (Uthmani), transliteration, Saheeh International, Roman Urdu (Maududi). */
export function QuranPassage({ surah, from, to, translit = false }: { surah: number; from: number; to: number; translit?: boolean }) {
  const ar = useEdition(ARABIC);
  const en = useEdition(EN);
  const ru = useEdition(ROMAN_URDU);
  const tl = useEdition(translit ? TRANSLITERATION : null);
  const err = ar.error ?? en.error;
  if (err) return <p role="alert" className="text-sm text-danger">{err} <button className="underline" onClick={() => { ar.retry(); en.retry(); ru.retry(); tl.retry(); }}>Retry</button></p>;
  const a = slice(ar.data, surah, from, to);
  if (!a) return <div className="space-y-2"><Skeleton className="h-10" /><Skeleton className="h-4 w-3/4" /></div>;
  const e = slice(en.data, surah, from, to);
  const r = slice(ru.data, surah, from, to);
  const t = slice(tl.data, surah, from, to);
  const name = ar.data![surah - 1].englishName;
  return (
    <div>
      <p lang="ar" className="arabic text-2xl leading-loose">{a.map((x) => x.text).join(" ")}</p>
      {t && <p className="mt-2 text-sm italic text-muted">{t.map((x) => x.text).join(" ")}</p>}
      {e && <p className="mt-2 leading-relaxed">{e.map((x) => x.text).join(" ")}</p>}
      {r && <p lang="ur-Latn" className="mt-2 leading-relaxed text-primary">{r.map((x) => x.text).join(" ")}</p>}
      <p className="mt-2 text-xs text-muted">Surah {name} ({surah}:{from}{to > from ? `–${to}` : ""}) · Saheeh International · Roman Urdu: Maududi</p>
    </div>
  );
}
