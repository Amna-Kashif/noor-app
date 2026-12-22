"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useMounted } from "@/client/hooks";
import { useLearning } from "@/client/learning";
import { ARABIC, useEdition } from "@/client/quran";
import { editionName, formatRef, passageHref, passageKey, usePassages } from "@/client/tafseer-passages";
import { surahMeta } from "@/client/tafseer-surahs";
import { lessonFor } from "@/content/lessons";
import { LangSwitch } from "@/components/LangSwitch";
import { BookmarkButton, CheckIcon, ProgressBar, StateBox, sliceAyahs } from "@/components/tafseer/parts";
import { Empty, Skeleton } from "@/components/ui";
import { useT } from "@/i18n";

export default function TafseerSurahPage() {
  const mounted = useMounted();
  const { surah: sp } = useParams<{ surah: string }>();
  const surah = /^\d+$/.test(sp ?? "") ? Number(sp) : NaN;
  if (!mounted) return <div className="space-y-3"><Skeleton className="h-24" />{Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-24" />)}</div>;
  return <SurahPassages key={surah} surah={surah} />;
}

function SurahPassages({ surah }: { surah: number }) {
  const { t } = useT();
  const reduce = useReducedMotion();
  const meta = surahMeta(surah);
  const list = usePassages(meta ? surah : null);
  const ar = useEdition(meta ? ARABIC : null);
  const learning = useLearning("tafseer");
  const arName = ar.data?.[surah - 1]?.name;
  const ayahs = useMemo(() => (meta ? sliceAyahs(ar.data, surah, 1, meta.ayahs) : null), [ar.data, surah, meta]);

  if (!meta) {
    return <Empty title={t("tafseer.invalidSurah")} body={t("tafseer.invalidSurahBody")} action={<Link href="/tafseer" className="inline-flex min-h-11 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-ink">{t("tafseer.allSurahs")}</Link>} />;
  }

  const passages = list.data?.passages ?? [];
  const learnedN = passages.filter((p) => learning.get("tafseer", passageKey(surah, p.from, p.to))?.status === "learned").length;

  return (
    <div>
      <nav aria-label="Breadcrumb" className="mb-3 flex flex-wrap items-center justify-between gap-3 text-sm">
        <Link href="/tafseer" className="inline-flex min-h-11 items-center gap-1 text-muted hover:text-ink"><span aria-hidden>←</span> {t("tafseer.allSurahs")}</Link>
        <LangSwitch />
      </nav>

      <header className="mb-5 rounded-[var(--radius-card)] border border-line bg-surface p-5 shadow-[var(--shadow)]">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold">{t("tafseer.title")} · {surah}</p>
            <h1 className="font-display text-3xl font-semibold tracking-tight">{meta.name}</h1>
            <p className="text-sm text-muted">{meta.meaning} · {t("tafseer.ayahsCount", { n: meta.ayahs })} · {meta.place === "makki" ? t("tafseer.filterMakki") : t("tafseer.filterMadani")}</p>
          </div>
          {arName && <p lang="ar" dir="rtl" className="arabic text-3xl leading-none text-gold">{arName}</p>}
        </div>
        {list.data && (
          <div className="mt-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="font-medium">{t("tafseer.passageCount", { n: passages.length })}</span>
              <span className="text-muted">{t("tafseer.surahProgress", { a: learnedN, b: passages.length })}</span>
            </div>
            <ProgressBar value={passages.length ? learnedN / passages.length : 0} label={t("tafseer.surahProgress", { a: learnedN, b: passages.length })} />
            <p className="text-xs text-muted">
              {list.data.grouping === "source" && list.data.sourceId ? t("tafseer.groupedBySource", { edition: editionName(list.data.sourceId) }) : t("tafseer.groupedByNoor")}
            </p>
          </div>
        )}
        <Link href={`/quran/${surah}`} className="mt-3 inline-flex min-h-11 items-center text-sm font-medium text-primary underline-offset-4 hover:underline">{t("tafseer.openReader")}</Link>
      </header>

      <h2 className="mb-3 font-display text-xl font-semibold">{t("tafseer.passages")}</h2>

      {list.loading && <div className="space-y-3" aria-busy="true">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-24" />)}<span className="sr-only">{t("common.loading")}</span></div>}
      {list.error && <StateBox error={list.error} onRetry={list.retry} offlineText={t("tafseer.passagesOffline")} errorText={t("tafseer.passagesError")} />}

      {list.data && (
        <ol className="space-y-3">
          {passages.map((p, i) => {
            const key = passageKey(surah, p.from, p.to);
            const learned = learning.get("tafseer", key)?.status === "learned";
            const lesson = lessonFor(surah, p.from, p.to);
            const first = ayahs?.[p.from - 1];
            return (
              <motion.li key={key} initial={reduce ? false : { opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-30px" }} transition={{ duration: 0.25 }}
                className="relative rounded-2xl border border-line bg-surface shadow-[var(--shadow)] hover:border-gold/60">
                <Link href={passageHref(surah, p.from, p.to)} className="block p-4 pr-16" aria-label={`${t("tafseer.passageOf", { a: i + 1, b: passages.length })}: ${t("tafseer.ayahRange", { range: formatRef(surah, p.from, p.to) })}${learned ? ` · ${t("tafseer.learnedBadge")}` : ""}`}>
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-lg font-semibold">{t("tafseer.ayahRange", { range: formatRef(surah, p.from, p.to) })}</span>
                    {learned && <span className="inline-flex items-center gap-1 rounded-full bg-ok/15 px-2 py-0.5 text-xs font-semibold text-ok"><CheckIcon className="h-3.5 w-3.5" />{t("tafseer.learnedBadge")}</span>}
                    {lesson && <span className="rounded-full bg-gold-soft px-2 py-0.5 text-xs font-semibold text-ink">{t("tafseer.hasLesson")}</span>}
                  </span>
                  {first ? (
                    <span lang="ar" dir="rtl" className="arabic mt-2 block truncate text-xl leading-loose text-ink/90">{first.text}</span>
                  ) : ar.loading ? <Skeleton className="mt-3 h-6 w-3/4" /> : null}
                </Link>
                <div className="absolute right-2 top-2">
                  <BookmarkButton surah={surah} from={p.from} to={p.to} compact />
                </div>
              </motion.li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
