"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { useMounted } from "@/client/hooks";
import { ARABIC, TRANSLATIONS, normalizeArabic, useEdition } from "@/client/quran";
import { useRows } from "@/client/store";
import { Button, Card, Empty, PageHeader, Skeleton, cx, inputCls } from "@/components/ui";

export default function QuranHome() {
  const mounted = useMounted();
  const ar = useEdition(ARABIC);
  const tr = useEdition(TRANSLATIONS[0].id);
  const [tab, setTab] = useState<"surah" | "juz" | "search">("surah");
  const [q, setQ] = useState("");
  const [sq, setSq] = useState("");
  const progress = useRows<{ id: string; day: string; lastSurah?: number; lastAyah?: number; updatedAt?: string }>("quranReadingProgress");
  const bookmarks = useRows<{ id: string; surah: number; ayah: number }>("quranBookmarks");

  const last = useMemo(() => [...progress].filter((p) => p.lastSurah).sort((a, b) => (b.updatedAt ?? "").localeCompare(a.updatedAt ?? ""))[0], [progress]);
  const surahs = ar.data;
  const filtered = useMemo(() => {
    if (!surahs) return [];
    const t = q.trim().toLowerCase();
    if (!t) return surahs;
    return surahs.filter((s) => String(s.number) === t || s.englishName.toLowerCase().includes(t) || s.englishNameTranslation.toLowerCase().includes(t) || normalizeArabic(s.name).includes(normalizeArabic(t)));
  }, [surahs, q]);

  const juzList = useMemo(() => {
    if (!surahs) return [];
    const m = new Map<number, { surah: number; ayah: number; name: string }>();
    for (const s of surahs) for (const a of s.ayahs) if (!m.has(a.juz)) m.set(a.juz, { surah: s.number, ayah: a.numberInSurah, name: s.englishName });
    return [...m].sort((a, b) => a[0] - b[0]);
  }, [surahs]);

  const hits = useMemo(() => {
    const t = sq.trim();
    if (t.length < 3 || !surahs) return [];
    const out: { s: number; a: number; text: string; en?: string }[] = [];
    const nt = normalizeArabic(t), lt = t.toLowerCase(), arabicQuery = /[؀-ۿ]/.test(t);
    for (const s of surahs) for (const a of s.ayahs) {
      const en = tr.data?.[s.number - 1].ayahs[a.numberInSurah - 1]?.text;
      if ((arabicQuery && normalizeArabic(a.text).includes(nt)) || (!arabicQuery && en?.toLowerCase().includes(lt))) out.push({ s: s.number, a: a.numberInSurah, text: a.text, en });
      if (out.length >= 40) return out;
    }
    return out;
  }, [sq, surahs, tr.data]);

  if (!mounted) return <Skeleton className="h-96" />;

  return (
    <>
      <PageHeader title="The Noble Quran" arabicTitle="القرآن الكريم" subtitle="Arabic text (Uthmani) from the Tanzil project via alquran.cloud — never altered by this app." />
      {last?.lastSurah && (
        <Link href={`/quran/${last.lastSurah}#a${last.lastAyah ?? 1}`} className="mb-5 flex items-center justify-between rounded-2xl bg-primary p-4 text-primary-ink">
          <span><span className="block text-xs uppercase opacity-80">Continue reading</span><span className="font-display text-lg font-semibold">Surah {surahs?.[last.lastSurah - 1]?.englishName ?? last.lastSurah} · Ayah {last.lastAyah}</span></span><span aria-hidden>→</span></Link>)}

      <div className="mb-4 flex flex-wrap gap-2" role="tablist">
        {([["surah", "Surahs"], ["juz", "Juz"], ["search", "Search ayahs"]] as const).map(([v, l]) => (
          <button key={v} role="tab" aria-selected={tab === v} onClick={() => setTab(v)} className={cx("min-h-10 rounded-full px-4 text-sm font-medium", tab === v ? "bg-primary text-primary-ink" : "border border-line text-muted hover:bg-surface-2")}>{l}</button>))}
        <span className="ml-auto text-sm text-muted">{bookmarks.length} bookmark{bookmarks.length === 1 ? "" : "s"}</span>
      </div>

      {ar.loading && <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 9 }, (_, i) => <Skeleton key={i} className="h-20" />)}</div>}
      {ar.error && <Card className="text-center"><p className="mb-3 text-sm text-danger">{ar.error}</p><Button onClick={ar.retry}>Try again</Button></Card>}

      {surahs && tab === "surah" && (<>
        <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search surahs" placeholder="Search by name, number or Arabic…" className={cx(inputCls, "mb-4")} />
        {filtered.length === 0 ? <Empty title="No surah found" body="Try the English name (e.g. Yasin) or a number from 1 to 114." action={<Button variant="soft" onClick={() => setQ("")}>Clear search</Button>} /> : (
          <ul className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((s, i) => (
              <motion.li key={s.number} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.3, delay: Math.min(i % 6, 5) * 0.03 }}>
                <Link href={`/quran/${s.number}`} className="flex items-center gap-4 rounded-2xl border border-line bg-surface p-4 shadow-[var(--shadow)] hover:border-gold/60">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary-soft font-display font-semibold text-primary tabular-nums">{s.number}</span>
                  <span className="min-w-0 flex-1"><span className="block truncate font-medium">{s.englishName}</span><span className="block truncate text-xs text-muted">{s.englishNameTranslation} · {s.ayahs.length} ayahs · {s.revelationType}</span></span>
                  <span lang="ar" className="arabic text-xl leading-none text-gold">{s.name.replace("سُورَةُ ", "")}</span>
                </Link></motion.li>))}
          </ul>)}
      </>)}

      {surahs && tab === "juz" && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {juzList.map(([j, start]) => (<li key={j}><Link href={`/quran/${start.surah}#a${start.ayah}`} className="block rounded-2xl border border-line bg-surface p-4 hover:border-gold/60"><span className="font-display text-lg font-semibold">Juz {j}</span><span className="block text-xs text-muted">Starts: {start.name} {start.ayah}</span></Link></li>))}
        </ul>)}

      {surahs && tab === "search" && (<>
        <input value={sq} onChange={(e) => setSq(e.target.value)} aria-label="Search ayahs" placeholder="Search the translation in English, or type Arabic text…" className={cx(inputCls, "mb-1")} />
        <p className="mb-4 text-xs text-muted">Type at least 3 characters. English search uses the Saheeh International translation{tr.loading ? " (loading…)" : ""}.</p>
        {sq.trim().length >= 3 && hits.length === 0 && <Empty title="No matches" body="Try a different word or spelling." />}
        <ul className="space-y-3">{hits.map((h) => (<li key={`${h.s}:${h.a}`}><Link href={`/quran/${h.s}#a${h.a}`} className="block rounded-2xl border border-line bg-surface p-4 hover:border-gold/60">
          <p className="text-xs text-muted">{surahs[h.s - 1].englishName} {h.s}:{h.a}</p><p lang="ar" className="arabic text-xl">{h.text}</p>{h.en && <p className="mt-1 text-sm text-muted">{h.en}</p>}</Link></li>))}</ul>
      </>)}
    </>
  );
}
