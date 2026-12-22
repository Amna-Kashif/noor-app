"use client";
import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { useMounted, useNow } from "@/client/hooks";
import { HADITH_SOURCES, useHadith, type HadithBookKey, type HadithItem } from "@/client/hadith";
import { remove, rowsOf, upsert, useRows } from "@/client/store";
import { Button, Card, Empty, PageHeader, Skeleton, cx, inputCls } from "@/components/ui";
import { HADITH_BOOKS } from "@/content/hadith-index";

type Fav = { id: string; duaKey: string };
const favKey = (b: HadithBookKey, n: number) => `hadith:${b}:${n}`;
const BOOKS = Object.keys(HADITH_SOURCES) as HadithBookKey[];

/** Which chapter holds a given hadith number (from the published index). */
function chapterOf(book: "bukhari" | "muslim", n: number) {
  return HADITH_BOOKS[book].find((c) => n >= c.first && n <= c.last)?.n ?? HADITH_BOOKS[book][0].n;
}

function HadithCard({ book, h, show, fav, onFav }: { book: HadithBookKey; h: HadithItem; show: { ar: boolean; en: boolean; ur: boolean }; fav: boolean; onFav: () => void }) {
  const src = HADITH_SOURCES[book];
  return (
    <Card id={`h-${h.number}`}>
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-primary">{src.title} · No. {h.number}</p>
          <p className="text-xs text-muted">{book === "nawawi" ? src.grading : h.grades.length ? h.grades.join(", ") : src.grading}</p>
        </div>
        <button onClick={onFav} aria-pressed={fav} aria-label={`${fav ? "Remove" : "Save"} hadith ${h.number} ${fav ? "from" : "to"} favourites`} className={cx("min-h-10 min-w-10 rounded-lg text-xl hover:bg-surface-2", fav ? "text-gold" : "text-muted")}>{fav ? "★" : "☆"}</button>
      </div>
      {show.ar && h.arabic && <p lang="ar" className="arabic text-xl leading-loose">{h.arabic}</p>}
      {show.en && h.eng && <p className={cx("leading-relaxed", show.ar && "mt-3 border-t border-line pt-3")}>{h.eng}</p>}
      {show.ur && h.urd && <p lang="ur" dir="rtl" className="arabic mt-3 border-t border-line pt-3 text-lg leading-loose">{h.urd}</p>}
    </Card>
  );
}

export default function AhadeesPage() {
  const mounted = useMounted();
  const now = useNow(3_600_000);
  const favs = useRows<Fav>("duaFavorites");
  const [book, setBook] = useState<HadithBookKey>("nawawi");
  const [section, setSection] = useState(1);
  const [q, setQ] = useState("");
  const [onlyFav, setOnlyFav] = useState(false);
  const [show, setShow] = useState({ ar: true, en: true, ur: false });
  const [jump, setJump] = useState<number | null>(null);

  const chapters = book === "nawawi" ? null : HADITH_BOOKS[book];
  const cur = useHadith(book, book === "nawawi" ? 1 : section);
  const daily = useHadith("nawawi", 1);
  const hadithOfDay = daily.data?.length ? daily.data[Math.floor(now.getTime() / 86_400_000) % daily.data.length] : null;

  const isFav = (b: HadithBookKey, n: number) => favs.some((f) => f.duaKey === favKey(b, n));
  const toggleFav = (b: HadithBookKey, n: number) => {
    const ex = rowsOf("duaFavorites").find((f) => f.duaKey === favKey(b, n));
    if (ex) remove("duaFavorites", ex.id); else upsert("duaFavorites", { duaKey: favKey(b, n), collection: "hadith" });
  };

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return (cur.data ?? []).filter((h) => (!onlyFav || isFav(book, h.number)) && (!needle || (h.eng ?? "").toLowerCase().includes(needle) || String(h.number) === needle));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cur.data, q, onlyFav, favs, book]);

  const saved = useMemo(() => favs.filter((f) => f.duaKey.startsWith("hadith:")).map((f) => { const [, b, n] = f.duaKey.split(":"); return { key: f.duaKey, book: b as HadithBookKey, n: Number(n) }; }).filter((x) => x.book in HADITH_SOURCES)
    .sort((a, b) => a.book.localeCompare(b.book) || a.n - b.n), [favs]);

  if (!mounted) return <Skeleton className="h-96" />;
  const currentChapter = chapters?.find((c) => c.n === section);
  const openSaved = (b: HadithBookKey, n: number) => {
    setBook(b); setQ(""); setOnlyFav(false); setJump(n);
    if (b !== "nawawi") setSection(chapterOf(b, n));
    setTimeout(() => document.getElementById(`h-${n}`)?.scrollIntoView({ behavior: "smooth", block: "center" }), 900);
  };

  return (
    <>
      <PageHeader title="Ahadees" arabicTitle="الأحاديث" subtitle="Sayings of the Prophet ﷺ from the most trusted collections — Arabic, English and Urdu, each with its source." />

      {hadithOfDay && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="relative mb-5 overflow-hidden rounded-3xl bg-primary p-6 text-primary-ink">
          <div className="pattern pointer-events-none absolute inset-0 invert" aria-hidden />
          <p className="relative text-xs uppercase tracking-wide opacity-80">Hadith of the day · Forty Hadith of an-Nawawi No. {hadithOfDay.number}</p>
          <p className="font-display relative mt-2 line-clamp-6 text-lg leading-snug">{hadithOfDay.eng}</p>
          <button className="relative mt-3 inline-flex min-h-11 items-center text-sm underline" onClick={() => openSaved("nawawi", hadithOfDay.number)}>Read in full</button>
        </motion.div>
      )}

      <div className="mb-4 flex flex-wrap items-center gap-2" role="tablist" aria-label="Collection">
        {BOOKS.map((b) => (
          <button key={b} role="tab" aria-selected={book === b} onClick={() => { setBook(b); setSection(1); setQ(""); setJump(null); }}
            className={cx("min-h-10 rounded-full px-4 text-sm font-medium", book === b ? "bg-primary text-primary-ink" : "border border-line text-muted hover:bg-surface-2")}>{HADITH_SOURCES[b].title}</button>
        ))}
      </div>
      <p className="mb-4 text-sm text-muted">{HADITH_SOURCES[book].blurb}</p>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Card className="space-y-3">
            {chapters && (
              <label className="block text-sm font-medium">Book / chapter
                <select value={section} onChange={(e) => { setSection(Number(e.target.value)); setJump(null); }} className={cx(inputCls, "mt-1")}>
                  {chapters.map((c) => <option key={c.n} value={c.n}>{c.n}. {c.name} ({c.first}–{c.last})</option>)}
                </select>
              </label>
            )}
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search this chapter in English, or type a hadith number" aria-label="Search hadith" className={inputCls} />
            <div className="flex flex-wrap items-center gap-4 text-sm">
              <label className="flex items-center gap-2"><input type="checkbox" className="accent-[var(--primary)]" checked={show.ar} onChange={(e) => setShow({ ...show, ar: e.target.checked })} />Arabic</label>
              <label className="flex items-center gap-2"><input type="checkbox" className="accent-[var(--primary)]" checked={show.en} onChange={(e) => setShow({ ...show, en: e.target.checked })} />English</label>
              {HADITH_SOURCES[book].langs.includes("urd") && <label className="flex items-center gap-2"><input type="checkbox" className="accent-[var(--primary)]" checked={show.ur} onChange={(e) => setShow({ ...show, ur: e.target.checked })} />Urdu</label>}
              <label className="ml-auto flex items-center gap-2"><input type="checkbox" className="accent-[var(--primary)]" checked={onlyFav} onChange={(e) => setOnlyFav(e.target.checked)} />Saved only</label>
            </div>
            {currentChapter && <p className="text-xs text-muted">Hadith {currentChapter.first}–{currentChapter.last} · {cur.data ? `${cur.data.length} loaded` : "loading…"}</p>}
          </Card>

          {cur.loading && <Skeleton className="h-48" />}
          {cur.error && <p role="alert" className="text-sm text-danger">{cur.error} <button className="underline" onClick={cur.retry}>Retry</button></p>}
          {!cur.loading && !cur.error && list.length === 0 && <Empty title={onlyFav ? "No saved hadith here" : "No matches"} body={onlyFav ? "Tap ☆ on a hadith to save it." : "Try different words, or clear the search."} />}
          {list.map((h) => (
            <div key={h.number} className={cx(jump === h.number && "rounded-2xl ring-2 ring-gold")}>
              <HadithCard book={book} h={h} show={show} fav={isFav(book, h.number)} onFav={() => toggleFav(book, h.number)} />
            </div>
          ))}
        </div>

        <div className="space-y-5">
          <Card>
            <h2 className="font-display mb-2 text-lg font-semibold">Saved hadith</h2>
            {saved.length === 0 ? <p className="text-sm text-muted">Nothing saved yet. Tap ☆ on any hadith.</p> : (
              <ul className="flex flex-wrap gap-2">{saved.map((s) => <li key={s.key}><Button variant="soft" className="!min-h-9 !px-3 text-xs" onClick={() => openSaved(s.book, s.n)}>{HADITH_SOURCES[s.book].title.replace("Sahih ", "").replace("Forty Hadith of an-", "")} {s.n}</Button></li>)}</ul>
            )}
          </Card>
          <Card>
            <p className="text-xs leading-relaxed text-muted">Texts are loaded unaltered from the open hadith-api project and cached on your device once opened. Chapter titles and numbering follow that source. Translations are by their original translators; for rulings, ask a qualified scholar.</p>
          </Card>
        </div>
      </div>
    </>
  );
}
