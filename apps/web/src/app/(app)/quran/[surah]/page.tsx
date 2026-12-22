"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import { dayKey, useMounted } from "@/client/hooks";
import { ARABIC, RECITERS, ROMAN_URDU, TRANSLATIONS, TRANSLITERATION, audioUrl, useEdition } from "@/client/quran";
import { remove, rowsOf, upsert, useRows } from "@/client/store";
import { TAFSIRS, useTafsir } from "@/client/tafsir";
import { Button, Card, Skeleton, cx } from "@/components/ui";

type Prefs = { translation: string; showTranslation: boolean; showTranslit: boolean; showRoman: boolean; size: number; night: boolean; reciter: string; speed: number; repeat: number; tafsir: number };
const DEF: Prefs = { translation: TRANSLATIONS[0].id, showTranslation: true, showTranslit: false, showRoman: true, size: 30, night: false, reciter: RECITERS[0].id, speed: 1, repeat: 1, tafsir: TAFSIRS[0].id };

function TafsirPanel({ id, surah, ayah, onId, onClose }: { id: number; surah: number; ayah: number; onId: (id: number) => void; onClose: () => void }) {
  const t = useTafsir(id, surah, ayah);
  const ed = TAFSIRS.find((x) => x.id === id) ?? TAFSIRS[0];
  return (
    <div className="mt-3 rounded-xl border border-gold/50 bg-surface-2 p-4" role="region" aria-label={`Tafseer of ${surah}:${ayah}`}>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <select aria-label="Tafseer edition" value={id} onChange={(e) => onId(Number(e.target.value))} className="min-h-10 min-w-0 flex-1 rounded-lg border border-line bg-bg px-2 text-sm text-ink">
          {TAFSIRS.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
        </select>
        <button onClick={onClose} className="min-h-10 rounded-lg px-3 text-sm text-primary">Close</button>
      </div>
      <p className="mb-2 text-xs text-muted">{ed.hint}{t.data && t.data.to > t.data.from ? ` · this passage explains ayahs ${t.data.from}–${t.data.to}` : ""}</p>
      {t.loading && <div className="space-y-2"><Skeleton className="h-4" /><Skeleton className="h-4 w-5/6" /><Skeleton className="h-4 w-4/6" /></div>}
      {t.error && <p role="alert" className="text-sm text-danger">{t.error} <button className="underline" onClick={t.retry}>Retry</button></p>}
      {t.data && t.data.blocks.length === 0 && <p className="text-sm text-muted">This edition has no commentary for this ayah. Try another edition above.</p>}
      {t.data && (
        <div lang={ed.lang} dir={ed.lang === "ur" ? "rtl" : "ltr"} className={cx("max-h-96 space-y-3 overflow-y-auto leading-relaxed", ed.lang === "ur" && "text-lg leading-loose")}>
          {t.data.blocks.map((b, i) => b.kind === "h" ? <h3 key={i} className="font-display font-semibold">{b.text}</h3> : <p key={i}>{b.text}</p>)}
        </div>
      )}
    </div>
  );
}

export default function Reader() {
  const mounted = useMounted();
  const { surah: sp } = useParams<{ surah: string }>();
  const n = Number(sp);
  const valid = Number.isInteger(n) && n >= 1 && n <= 114;
  const [prefs, setPrefs] = useState<Prefs>(DEF);
  useEffect(() => { try { setPrefs({ ...DEF, ...JSON.parse(localStorage.getItem("noor:reader") ?? "{}") }); } catch { /* defaults */ } }, []);
  const set = (p: Partial<Prefs>) => setPrefs((x) => { const v = { ...x, ...p }; localStorage.setItem("noor:reader", JSON.stringify(v)); return v; });

  const ar = useEdition(ARABIC);
  const tr = useEdition(prefs.showTranslation ? prefs.translation : null);
  const tl = useEdition(prefs.showTranslit ? TRANSLITERATION : null);
  const ru = useEdition(prefs.showRoman ? ROMAN_URDU : null);
  const bookmarks = useRows<{ id: string; surah: number; ayah: number }>("quranBookmarks");
  const [playing, setPlaying] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [audioErr, setAudioErr] = useState("");
  const [toast, setToast] = useState("");
  const [tafAyah, setTafAyah] = useState<number | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const reps = useRef(0);

  const surah = ar.data?.[n - 1];
  const trDir = TRANSLATIONS.find((t) => t.id === prefs.translation)?.dir ?? "ltr";
  const marked = useMemo(() => new Set(bookmarks.filter((b) => b.surah === n).map((b) => b.ayah)), [bookmarks, n]);

  const play = useCallback((ayah: number) => {
    if (!surah) return;
    setAudioErr(""); reps.current = 0;
    const a = audio.current ?? (audio.current = new Audio());
    a.src = audioUrl(prefs.reciter, n, ayah); a.playbackRate = prefs.speed;
    setPlaying(ayah); setPaused(false);
    a.play().catch(() => setAudioErr(navigator.onLine ? "Couldn't play this recitation. Try another reciter." : "Audio needs an internet connection."));
    document.getElementById(`a${ayah}`)?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [surah, n, prefs.reciter, prefs.speed]);

  useEffect(() => {
    const a = audio.current ?? (audio.current = new Audio());
    a.onended = () => {
      if (!surah || playing == null) return;
      if (reps.current + 1 < prefs.repeat) { reps.current++; a.currentTime = 0; void a.play(); return; }
      if (playing < surah.ayahs.length) play(playing + 1); else { setPlaying(null); }
    };
    a.onerror = () => setAudioErr("Couldn't load this recitation. Check your connection or choose another reciter.");
    return () => { a.onended = null; a.onerror = null; };
  }, [playing, prefs.repeat, surah, play]);
  useEffect(() => { if (audio.current) audio.current.playbackRate = prefs.speed; }, [prefs.speed]);
  useEffect(() => () => { audio.current?.pause(); }, []);
  useEffect(() => { if (surah && location.hash) setTimeout(() => document.getElementById(location.hash.slice(1))?.scrollIntoView({ block: "center" }), 150); }, [surah]);

  function toggleBookmark(ayah: number) {
    const ex = rowsOf("quranBookmarks").find((b) => b.surah === n && b.ayah === ayah);
    if (ex) { remove("quranBookmarks", ex.id); setToast("Bookmark removed"); } else { upsert("quranBookmarks", { surah: n, ayah }); setToast(`Bookmarked ${n}:${ayah}`); }
    setTimeout(() => setToast(""), 1800);
  }
  function markRead(ayah: number) {
    const today = dayKey(new Date());
    const ex = rowsOf("quranReadingProgress").find((p) => p.day === today);
    const sameSurah = ex?.lastSurah === n && typeof ex.lastAyah === "number" && ayah > ex.lastAyah;
    const delta = sameSurah ? ayah - (ex!.lastAyah as number) : ex?.lastSurah === n && ayah <= (ex?.lastAyah as number) ? 0 : ayah;
    upsert("quranReadingProgress", { day: today, ayahsRead: ((ex?.ayahsRead as number) ?? 0) + delta, lastSurah: n, lastAyah: ayah }, ex?.id);
    setToast(`Saved your place at ${n}:${ayah}`); setTimeout(() => setToast(""), 1800);
  }

  if (!valid) return <Card className="text-center"><p>That surah doesn't exist.</p><Link href="/quran" className="text-primary">Back to Quran</Link></Card>;
  if (!mounted) return <Skeleton className="h-96" />;

  return (
    <div className={cx("-mx-[var(--spacing-gutter)] rounded-3xl px-[var(--spacing-gutter)] py-4 transition-colors", prefs.night && "bg-[#05090f] text-[#e6dfc9] [--line:#1b2638] [--muted:#8e9bad] [--surface:#0b1220]")}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <Link href="/quran" className="inline-flex min-h-11 items-center text-sm text-primary">← All surahs</Link>
        <div className="flex gap-2">
          {n > 1 && <Link href={`/quran/${n - 1}`} className="rounded-lg border border-line px-3 py-2 text-sm" aria-label="Previous surah">‹</Link>}
          {n < 114 && <Link href={`/quran/${n + 1}`} className="rounded-lg border border-line px-3 py-2 text-sm" aria-label="Next surah">›</Link>}
        </div>
      </div>

      {ar.loading && <div className="space-y-4">{Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-28" />)}</div>}
      {ar.error && <Card className="text-center"><p className="mb-3 text-sm text-danger">{ar.error}</p><Button onClick={ar.retry}>Try again</Button></Card>}

      {surah && (<>
        <header className="mb-6 text-center">
          <p lang="ar" className="arabic text-4xl text-gold">{surah.name}</p>
          <h1 className="font-display text-2xl font-semibold">{surah.englishName} — {surah.englishNameTranslation}</h1>
          <p className="text-sm text-muted">{surah.revelationType} · {surah.ayahs.length} ayahs · Juz {surah.ayahs[0].juz}</p>
        </header>

        <details className="mb-5 rounded-2xl border border-line bg-surface p-4 text-sm" open={false}>
          <summary className="cursor-pointer font-medium">Reading & audio settings</summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <label>Translation<select className="mt-1 min-h-10 w-full rounded-lg border border-line bg-bg px-2 text-ink" value={prefs.translation} onChange={(e) => set({ translation: e.target.value, showTranslation: true })}>{TRANSLATIONS.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}</select></label>
            <label>Reciter<select className="mt-1 min-h-10 w-full rounded-lg border border-line bg-bg px-2 text-ink" value={prefs.reciter} onChange={(e) => { set({ reciter: e.target.value }); }}>{RECITERS.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></label>
            <label>Speed<select className="mt-1 min-h-10 w-full rounded-lg border border-line bg-bg px-2 text-ink" value={prefs.speed} onChange={(e) => set({ speed: Number(e.target.value) })}>{[0.75, 1, 1.25, 1.5].map((s) => <option key={s} value={s}>{s}×</option>)}</select></label>
            <label>Repeat each ayah<select className="mt-1 min-h-10 w-full rounded-lg border border-line bg-bg px-2 text-ink" value={prefs.repeat} onChange={(e) => set({ repeat: Number(e.target.value) })}>{[1, 2, 3, 5, 10].map((s) => <option key={s} value={s}>{s}×</option>)}</select></label>
            <label>Arabic size: {prefs.size}px<input type="range" min={22} max={56} value={prefs.size} onChange={(e) => set({ size: Number(e.target.value) })} className="mt-3 w-full accent-[var(--primary)]" /></label>
            <div className="flex flex-col gap-2 pt-1">
              <label className="flex items-center gap-2"><input type="checkbox" checked={prefs.showTranslation} onChange={(e) => set({ showTranslation: e.target.checked })} className="accent-[var(--primary)]" />Show translation</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={prefs.showRoman} onChange={(e) => set({ showRoman: e.target.checked })} className="accent-[var(--primary)]" />Roman Urdu translation</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={prefs.showTranslit} onChange={(e) => set({ showTranslit: e.target.checked })} className="accent-[var(--primary)]" />Show transliteration</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={prefs.night} onChange={(e) => set({ night: e.target.checked })} className="accent-[var(--primary)]" />Reader night mode</label>
            </div>
          </div>
        </details>
        {ru.error && <p role="alert" className="mb-3 text-sm text-danger">Roman Urdu: {ru.error} <button className="underline" onClick={ru.retry}>Retry</button></p>}
        {tr.error && <p role="alert" className="mb-3 text-sm text-danger">{tr.error} <button className="underline" onClick={tr.retry}>Retry</button></p>}
        {audioErr && <p role="alert" className="mb-3 text-sm text-danger">{audioErr}</p>}

        <ol className="space-y-4 pb-28">
          {surah.ayahs.map((a, i) => (
            <motion.li key={a.number} id={`a${a.numberInSurah}`} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.35 }}
              className={cx("scroll-mt-24 rounded-2xl border bg-surface p-4 sm:p-5", playing === a.numberInSurah ? "border-gold shadow-[0_0_0_3px_var(--gold-soft)]" : "border-line")}>
              <div className="mb-2 flex items-center justify-between gap-2 text-xs text-muted">
                <span className="rounded-full bg-primary-soft px-2.5 py-1 font-medium text-primary tabular-nums">{n}:{a.numberInSurah}</span>
                <span className="flex gap-1">
                  <button className="min-h-9 rounded-lg px-2.5 hover:bg-surface-2" onClick={() => (playing === a.numberInSurah && !paused ? (audio.current?.pause(), setPaused(true)) : playing === a.numberInSurah ? (void audio.current?.play(), setPaused(false)) : play(a.numberInSurah))} aria-label={`${playing === a.numberInSurah && !paused ? "Pause" : "Play"} ayah ${a.numberInSurah}`}>{playing === a.numberInSurah && !paused ? "❚❚ Pause" : "▶ Play"}</button>
                  <button className={cx("min-h-9 rounded-lg px-2.5 hover:bg-surface-2", marked.has(a.numberInSurah) && "text-gold")} aria-pressed={marked.has(a.numberInSurah)} onClick={() => toggleBookmark(a.numberInSurah)} aria-label={`Bookmark ayah ${a.numberInSurah}`}>{marked.has(a.numberInSurah) ? "★ Saved" : "☆ Bookmark"}</button>
                  <button className={cx("min-h-9 rounded-lg px-2.5 hover:bg-surface-2", tafAyah === a.numberInSurah && "text-gold")} aria-expanded={tafAyah === a.numberInSurah} onClick={() => setTafAyah(tafAyah === a.numberInSurah ? null : a.numberInSurah)} aria-label={`Tafseer of ayah ${a.numberInSurah}`}>📖 Tafseer</button>
                  <button className="min-h-9 rounded-lg px-2.5 hover:bg-surface-2" onClick={() => markRead(a.numberInSurah)} aria-label={`Mark read up to ayah ${a.numberInSurah}`}>✓ Read to here</button>
                </span>
              </div>
              <p lang="ar" className="arabic" style={{ fontSize: prefs.size }}>{a.text}</p>
              {prefs.showTranslit && tl.data && <p className="mt-2 text-sm italic text-muted">{tl.data[n - 1].ayahs[i].text}</p>}
              {prefs.showRoman && ru.data && <p lang="ur-Latn" className="mt-2 leading-relaxed text-primary"><span className="mr-2 rounded bg-primary-soft px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide">Roman Urdu</span>{ru.data[n - 1].ayahs[i].text}</p>}
              {prefs.showRoman && ru.loading && <Skeleton className="mt-2 h-5 w-2/3" />}
              {prefs.showTranslation && tr.data && <p dir={trDir} lang={trDir === "rtl" ? "ur" : "en"} className={cx("mt-2 leading-relaxed", trDir === "rtl" && "text-lg")}>{tr.data[n - 1].ayahs[i].text}</p>}
              {prefs.showTranslation && tr.loading && <Skeleton className="mt-2 h-5 w-3/4" />}
              {tafAyah === a.numberInSurah && <TafsirPanel id={prefs.tafsir} surah={n} ayah={a.numberInSurah} onId={(id) => set({ tafsir: id })} onClose={() => setTafAyah(null)} />}
            </motion.li>))}
        </ol>

        {playing != null && (
          <div className="fixed inset-x-3 bottom-20 z-40 mx-auto flex max-w-xl items-center justify-between gap-2 rounded-2xl border border-line bg-surface/95 px-3 py-2 shadow-[var(--shadow)] backdrop-blur lg:bottom-6">
            <span className="text-sm">{surah.englishName} {n}:{playing}</span>
            <span className="flex gap-1">
              <Button variant="ghost" className="!min-h-10 !px-3" onClick={() => playing > 1 && play(playing - 1)} aria-label="Previous ayah" disabled={playing <= 1}>⏮</Button>
              <Button variant="soft" className="!min-h-10 !px-4" onClick={() => { if (paused) { void audio.current?.play(); setPaused(false); } else { audio.current?.pause(); setPaused(true); } }} aria-label={paused ? "Resume" : "Pause"}>{paused ? "▶" : "❚❚"}</Button>
              <Button variant="ghost" className="!min-h-10 !px-3" onClick={() => playing < surah.ayahs.length && play(playing + 1)} aria-label="Next ayah" disabled={playing >= surah.ayahs.length}>⏭</Button>
              <Button variant="ghost" className="!min-h-10 !px-3" onClick={() => { audio.current?.pause(); setPlaying(null); }} aria-label="Stop">■</Button>
            </span>
          </div>)}
        {toast && <div role="status" className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-full bg-ink px-4 py-2 text-sm text-bg shadow-lg">{toast}</div>}
      </>)}
    </div>
  );
}
