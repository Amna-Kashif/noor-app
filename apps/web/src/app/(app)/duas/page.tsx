"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { useMounted } from "@/client/hooks";
import { remove, rowsOf, upsert, useRows } from "@/client/store";
import { QuranPassage } from "@/components/QuranPassage";
import { Card, Empty, PageHeader, Skeleton, cx, inputCls } from "@/components/ui";
import { ALL_DUAS, DUA_COLLECTIONS, type DuaItem } from "@/content/duas";

const key = (d: DuaItem) => `dua:${d.id}`;

export default function DuasPage() {
  const mounted = useMounted();
  const favs = useRows<{ id: string; duaKey: string }>("duaFavorites");
  const [tab, setTab] = useState<string>(DUA_COLLECTIONS[0].key);
  const [q, setQ] = useState("");
  const [onlyFav, setOnlyFav] = useState(false);
  const [ur, setUr] = useState(false);
  const isFav = (d: DuaItem) => favs.some((f) => f.duaKey === key(d));
  const toggle = (d: DuaItem) => { const ex = rowsOf("duaFavorites").find((f) => f.duaKey === key(d)); if (ex) remove("duaFavorites", ex.id); else upsert("duaFavorites", { duaKey: key(d), collection: "dua" }); };

  const items = useMemo(() => {
    const n = q.trim().toLowerCase();
    const base = n || onlyFav ? ALL_DUAS : DUA_COLLECTIONS.find((c) => c.key === tab)!.items;
    return base.filter((d) => (!onlyFav || favs.some((f) => f.duaKey === key(d))) && (!n || [d.title, d.when, d.whenUr, `${d.surah}:${d.from}`].some((s) => s.toLowerCase().includes(n))));
  }, [q, onlyFav, tab, favs]);
  if (!mounted) return <Skeleton className="h-96" />;
  const coll = DUA_COLLECTIONS.find((c) => c.key === tab)!;

  return (
    <>
      <PageHeader title="Du'as of the Quran" arabicTitle="الأدعية" subtitle="Prayers Allah Himself recorded in the Quran, grouped by need — each with Arabic, transliteration, English and Roman Urdu." />
      <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Collections">
        {DUA_COLLECTIONS.map((c) => <button key={c.key} role="tab" aria-selected={tab === c.key && !q && !onlyFav} onClick={() => { setTab(c.key); setQ(""); setOnlyFav(false); }} className={cx("min-h-10 rounded-full px-4 text-sm font-medium", tab === c.key && !q && !onlyFav ? "bg-primary text-primary-ink" : "border border-line text-muted hover:bg-surface-2")}>{c.label}</button>)}
      </div>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search all du'as (e.g. parents, exam, forgiveness)" aria-label="Search du'as" className={cx(inputCls, "max-w-md flex-1")} />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-[var(--primary)]" checked={onlyFav} onChange={(e) => setOnlyFav(e.target.checked)} />Favourites only</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-[var(--primary)]" checked={ur} onChange={(e) => setUr(e.target.checked)} />Explain in Roman Urdu</label>
      </div>
      {!q && !onlyFav && <p className="mb-4 text-sm text-muted">{coll.blurb}</p>}
      {items.length === 0 && <Empty title="No du'a found" body={onlyFav ? "Tap ☆ on a du'a to save it here." : "Try other words."} />}
      <div className="grid gap-4 lg:grid-cols-2">
        {items.map((d, i) => (
          <motion.div key={d.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 6) * 0.03 }}>
            <Card className="h-full">
              <div className="mb-2 flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-semibold">{d.title}</h2>
                  <p className="mt-1 text-sm text-muted">{ur ? d.whenUr : d.when}</p>
                </div>
                <button onClick={() => toggle(d)} aria-pressed={isFav(d)} aria-label={`${isFav(d) ? "Remove" : "Save"} ${d.title} ${isFav(d) ? "from" : "to"} favourites`} className={cx("min-h-10 min-w-10 rounded-lg text-xl hover:bg-surface-2", isFav(d) ? "text-gold" : "text-muted")}>{isFav(d) ? "★" : "☆"}</button>
              </div>
              <QuranPassage surah={d.surah} from={d.from} to={d.to} translit />
              <Link href={`/quran/${d.surah}#a${d.from}`} className="mt-2 inline-block min-h-10 py-2 text-sm text-primary">Read in context →</Link>
            </Card>
          </motion.div>
        ))}
      </div>
      <p className="mt-6 text-xs text-muted">These are du&apos;as quoted in the Quran. Daily supplications from hadith are in <Link href="/adhkar" className="text-primary">Adhkar</Link>. The &ldquo;when to use&rdquo; notes are guidance written for Noor, not rulings.</p>
    </>
  );
}
