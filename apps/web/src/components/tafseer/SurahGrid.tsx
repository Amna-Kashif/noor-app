"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { matchSurahs } from "@/client/tafseer-passages";
import { Button, Empty, cx, inputCls } from "@/components/ui";
import { useT } from "@/i18n";

type Place = "all" | "makki" | "madani";

/** 114-surah browser with name/number filter, Makki/Madani filter, Mushaf/revelation order, per-surah learned count. */
export function SurahGrid({ learnedBySurah }: { learnedBySurah: Map<number, number> }) {
  const { t } = useT();
  const reduce = useReducedMotion();
  const [q, setQ] = useState("");
  const [place, setPlace] = useState<Place>("all");
  const [order, setOrder] = useState<"mushaf" | "revelation">("mushaf");
  const list = useMemo(() => {
    const m = matchSurahs(q).filter((s) => place === "all" || s.place === place);
    return order === "revelation" ? [...m].sort((a, b) => a.order - b.order) : m;
  }, [q, place, order]);

  const chip = (on: boolean) => cx("min-h-11 rounded-full px-4 text-sm font-medium", on ? "bg-primary text-primary-ink" : "border border-line text-muted hover:bg-surface-2");

  return (
    <div>
      <input value={q} onChange={(e) => setQ(e.target.value)} aria-label={t("tafseer.surahFilter")} placeholder={t("tafseer.surahFilter")} className={cx(inputCls, "mb-3")} type="search" />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div role="group" aria-label={t("tafseer.browseTitle")} className="flex flex-wrap gap-2">
          {([["all", t("tafseer.filterAll")], ["makki", t("tafseer.filterMakki")], ["madani", t("tafseer.filterMadani")]] as const).map(([v, l]) => (
            <button key={v} type="button" aria-pressed={place === v} onClick={() => setPlace(v)} className={chip(place === v)}>{l}</button>
          ))}
        </div>
        <div role="group" aria-label={t("tafseer.sortMushaf")} className="ml-auto flex flex-wrap gap-2">
          {([["mushaf", t("tafseer.sortMushaf")], ["revelation", t("tafseer.sortRevelation")]] as const).map(([v, l]) => (
            <button key={v} type="button" aria-pressed={order === v} onClick={() => setOrder(v)} className={chip(order === v)}>{l}</button>
          ))}
        </div>
      </div>
      {list.length === 0 ? (
        <Empty title={t("tafseer.noSurah")} body={t("tafseer.noSurahBody")} action={<Button variant="soft" onClick={() => { setQ(""); setPlace("all"); }}>{t("common.all")}</Button>} />
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((s, i) => {
            const n = learnedBySurah.get(s.number) ?? 0;
            return (
              <motion.li key={s.number} initial={reduce ? false : { opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.3, delay: Math.min(i % 6, 5) * 0.03 }}>
                <Link href={`/tafseer/${s.number}`} className="flex min-h-[4.5rem] items-center gap-4 rounded-2xl border border-line bg-surface p-4 shadow-[var(--shadow)] hover:border-gold/60 focus-visible:border-gold">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary-soft font-display font-semibold text-primary tabular-nums">{s.number}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{s.name}</span>
                    <span className="block truncate text-xs text-muted">
                      {s.meaning} · {t("tafseer.ayahsCount", { n: s.ayahs })} · {s.place === "makki" ? t("tafseer.filterMakki") : t("tafseer.filterMadani")}
                      {order === "revelation" && <> · {t("tafseer.revealedOrder", { n: s.order })}</>}
                    </span>
                  </span>
                  {n > 0 && <span className="shrink-0 rounded-full bg-ok/15 px-2.5 py-1 text-xs font-semibold text-ok">{t("tafseer.learnedInSurah", { n })}</span>}
                </Link>
              </motion.li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
