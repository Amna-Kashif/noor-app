"use client";
import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { dayKey, useMounted, useNow } from "@/client/hooks";
import { ARABIC, useEdition } from "@/client/quran";
import { remove, rowsOf, upsert, useRows } from "@/client/store";
import { Button, Card, PageHeader, Ring, Skeleton, cx } from "@/components/ui";
import { ADHKAR, PERIODS, adhkarFor, counterKey, type Dhikr, type Period } from "@/content/adhkar";

type Session = { id: string; day: string; phrase: string; count: number; target?: number | null };
type Fav = { id: string; duaKey: string };

function defaultPeriod(h: number): Period { return h < 12 ? "morning" : h < 21 ? "evening" : "sleep"; }

export default function AdhkarPage() {
  const mounted = useMounted();
  const now = useNow(60_000);
  const sessions = useRows<Session>("dhikrSessions");
  const favs = useRows<Fav>("duaFavorites");
  const quran = useEdition(ARABIC);
  const [pick, setPick] = useState<Period | null>(null);
  const [onlyFav, setOnlyFav] = useState(false);
  const period = pick ?? defaultPeriod(now.getHours());
  const today = dayKey(now);

  const countOf = (p: Period, id: string) => sessions.find((s) => s.day === today && s.phrase === counterKey(p, id))?.count ?? 0;
  const items = useMemo(() => adhkarFor(period).filter((d) => !onlyFav || favs.some((f) => f.duaKey === d.id)), [period, onlyFav, favs]);

  const progress = useMemo(() => {
    const all = adhkarFor(period);
    const done = all.filter((d) => (sessions.find((s) => s.day === today && s.phrase === counterKey(period, d.id))?.count ?? 0) >= d.count).length;
    return { done, total: all.length };
  }, [period, sessions, today]);

  if (!mounted) return <Skeleton className="h-96" />;

  const tap = (d: Dhikr) => {
    const ex = rowsOf("dhikrSessions").find((s) => s.day === today && s.phrase === counterKey(period, d.id));
    const next = Math.min(d.count, ((ex?.count as number) ?? 0) + 1);
    if (next === ((ex?.count as number) ?? 0)) return;
    upsert("dhikrSessions", { day: today, phrase: counterKey(period, d.id), count: next, target: d.count }, ex?.id);
    if ("vibrate" in navigator) navigator.vibrate(next >= d.count ? [30, 30, 60] : 10);
  };
  const reset = (d: Dhikr) => { const ex = rowsOf("dhikrSessions").find((s) => s.day === today && s.phrase === counterKey(period, d.id)); if (ex) remove("dhikrSessions", ex.id); };
  const toggleFav = (d: Dhikr) => { const ex = rowsOf("duaFavorites").find((f) => f.duaKey === d.id); if (ex) remove("duaFavorites", ex.id); else upsert("duaFavorites", { duaKey: d.id }); };

  const arabicFor = (d: Dhikr) => {
    if (d.quran) {
      if (quran.error) return null;
      if (!quran.data) return undefined;
      return d.quran.map(({ surah, from, to }) => quran.data![surah - 1].ayahs.filter((a) => a.numberInSurah >= from && a.numberInSurah <= to).map((a) => a.text).join(" ")).join("  ");
    }
    return period === "evening" && d.eveningArabic ? d.eveningArabic : d.arabic;
  };

  return (
    <>
      <PageHeader title="Everyday adhkar" arabicTitle="الأذكار" subtitle="Remembrance for morning, evening, after prayer and sleep — each with its source." />
      <div className="mb-4 flex flex-wrap items-center gap-2" role="tablist" aria-label="Time of day">
        {PERIODS.map((p) => (
          <button key={p.key} role="tab" aria-selected={period === p.key} onClick={() => setPick(p.key)} className={cx("min-h-10 rounded-full px-4 text-sm font-medium", period === p.key ? "bg-primary text-primary-ink" : "border border-line text-muted hover:bg-surface-2")}>{p.label}</button>
        ))}
        <label className="ml-auto flex items-center gap-2 text-sm"><input type="checkbox" className="accent-[var(--primary)]" checked={onlyFav} onChange={(e) => setOnlyFav(e.target.checked)} />Favourites only</label>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <p className="text-sm text-muted">{PERIODS.find((p) => p.key === period)!.hint}</p>
          {items.length === 0 && <Card className="text-center text-sm text-muted">No favourites in this time yet. Tap ☆ on an dhikr to save it here.</Card>}
          {quran.error && items.some((d) => d.quran) && <p role="alert" className="text-sm text-danger">{quran.error} <button className="underline" onClick={quran.retry}>Retry</button></p>}
          {items.map((d, i) => {
            const c = countOf(period, d.id); const done = c >= d.count; const fav = favs.some((f) => f.duaKey === d.id);
            const ar = arabicFor(d);
            const translit = period === "evening" && d.eveningTransliteration ? d.eveningTransliteration : d.transliteration;
            return (
              <motion.div key={d.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 6) * 0.04 }}>
                <Card className={cx(done && "border-primary")}>
                  <div className="mb-2 flex items-start justify-between gap-3">
                    <h2 className="font-display text-lg font-semibold">{d.title}</h2>
                    <button onClick={() => toggleFav(d)} aria-pressed={fav} aria-label={`${fav ? "Remove" : "Add"} ${d.title} ${fav ? "from" : "to"} favourites`} className={cx("min-h-10 min-w-10 rounded-lg text-xl hover:bg-surface-2", fav ? "text-gold" : "text-muted")}>{fav ? "★" : "☆"}</button>
                  </div>
                  {ar === undefined ? <Skeleton className="h-16" /> : ar ? <p lang="ar" className="arabic text-2xl">{ar}</p> : d.quran ? <p className="text-sm text-muted">Arabic unavailable offline until the Quran text is downloaded once.</p> : null}
                  {translit && <p className="mt-2 text-sm italic text-muted">{translit}</p>}
                  <p className="mt-2 text-sm leading-relaxed">{d.translation}</p>
                  <p className="mt-2 text-xs text-muted">{d.reference} · {d.grading}</p>
                  <div className="mt-4 flex items-center gap-3">
                    <motion.button whileTap={{ scale: 0.95 }} onClick={() => tap(d)} disabled={done} aria-label={`Count ${d.title}: ${c} of ${d.count}`}
                      className={cx("min-h-12 flex-1 rounded-xl text-sm font-semibold", done ? "bg-primary-soft text-primary" : "bg-primary text-primary-ink")}>
                      {done ? "Completed ✓" : d.count === 1 ? "Mark as done" : `Tap to count · ${c} / ${d.count}`}
                    </motion.button>
                    {c > 0 && <Button variant="ghost" onClick={() => reset(d)} aria-label={`Reset ${d.title}`}>Reset</Button>}
                  </div>
                  {d.count > 1 && <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-2"><motion.div className="h-full bg-gold" animate={{ width: `${(c / d.count) * 100}%` }} /></div>}
                </Card>
              </motion.div>
            );
          })}
        </div>

        <div className="space-y-5">
          <Card className="flex items-center gap-5">
            <Ring value={progress.total ? progress.done / progress.total : 0} label={`${progress.done}/${progress.total}`} sub="done" tone="gold" />
            <p className="text-sm text-muted">{progress.done === progress.total ? "All done for this time — may Allah accept it. 🌙" : "Little and consistent is most beloved to Allah."}</p>
          </Card>
          <Card><h2 className="font-display mb-2 text-lg font-semibold">Today across the day</h2>
            <ul className="space-y-2 text-sm">
              {PERIODS.map((p) => { const all = adhkarFor(p.key); const d = all.filter((x) => countOf(p.key, x.id) >= x.count).length;
                return <li key={p.key} className="flex items-center gap-3"><span className="w-28 text-muted">{p.label}</span><div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-2"><div className="h-full bg-primary" style={{ width: `${(d / all.length) * 100}%` }} /></div><span className="w-10 text-right tabular-nums">{d}/{all.length}</span></li>; })}
            </ul></Card>
          <Card><p className="text-xs text-muted">{ADHKAR.length} adhkar. Quranic recitations are loaded directly from the Quran text source; du'as are quoted from hadith collections with references. Counters reset each day and sync to your account.</p></Card>
        </div>
      </div>
    </>
  );
}
