"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { dayKey, useMounted } from "@/client/hooks";
import { useLearning } from "@/client/learning";
import {
  DAILY_SURAHS, countBySurah, dailyPick, findPassageIndex, formatRef, lessonTopics, loadPassages, matchSurahs, nextUnlearned,
  parsePassageKey, parseRefQuery, passageHref, pickSession, searchLessons, useOnline, usePassages,
} from "@/client/tafseer-passages";
import { surahMeta } from "@/client/tafseer-surahs";
import { LESSONS } from "@/content/lessons";
import { LangSwitch } from "@/components/LangSwitch";
import { SurahGrid } from "@/components/tafseer/SurahGrid";
import { StarIcon, useTafseerBookmarks } from "@/components/tafseer/parts";
import { Button, Card, Crescent, Empty, Skeleton, cx, inputCls, rise, stagger } from "@/components/ui";
import { useT } from "@/i18n";

export default function TafseerHome() {
  const mounted = useMounted();
  if (!mounted) return <div className="space-y-4"><Skeleton className="h-48" /><Skeleton className="h-24" /><Skeleton className="h-96" /></div>;
  return <TafseerHomeInner />;
}

function TafseerHomeInner() {
  const { t, lang } = useT();
  const router = useRouter();
  const reduce = useReducedMotion();
  const online = useOnline();
  const learning = useLearning("tafseer");
  const bookmarks = useTafseerBookmarks();
  const [q, setQ] = useState("");
  const [topic, setTopic] = useState<string | null>(null);
  const [session, setSession] = useState<"idle" | "busy" | "error">("idle");

  const learnedKeys = useMemo(() => learning.learned.map((r) => r.itemKey), [learning.learned]);
  const learnedBySurah = useMemo(() => countBySurah(learnedKeys), [learnedKeys]);
  const last = learning.lastOpened;
  const lastRef = parsePassageKey(last?.itemKey);

  // Daily passage: deterministic by date — an editorial lesson if any exist, else the opening passage of a well-known surah.
  const today = dayKey(new Date());
  const dailyLesson = dailyPick(LESSONS, today);
  const dailySurah = dailyLesson ? null : dailyPick(DAILY_SURAHS, today) ?? 1;
  const dailyList = usePassages(dailySurah);
  const dailyFirst = dailyList.data?.passages[0];

  const topics = useMemo(() => lessonTopics(LESSONS), []);
  const ref = parseRefQuery(q);
  const surahHits = useMemo(() => (q.trim() && !ref ? matchSurahs(q).slice(0, 8) : []), [q, ref]);
  const lessonHits = useMemo(() => {
    const byText = q.trim() ? searchLessons(LESSONS, q, lang) : [];
    const pool = topic ? (q.trim() ? byText : LESSONS).filter((l) => l.topics.includes(topic)) : byText;
    return pool.slice(0, 12);
  }, [q, topic, lang]);
  const searching = !!q.trim() || !!topic;

  async function startSession() {
    setSession("busy");
    const target = pickSession(LESSONS, learnedKeys, last?.itemKey);
    try {
      const list = await loadPassages(target.surah);
      const p = target.kind === "continue"
        ? nextUnlearned(list.passages, target.surah, new Set(learnedKeys), target.after)
        : list.passages[findPassageIndex(list.passages, target.ayah)];
      if (p) router.push(passageHref(target.surah, p.from, p.to));
      else router.push(`/tafseer/${Math.min(114, target.surah + 1)}`);
      setSession("idle");
    } catch { setSession("error"); }
  }

  return (
    <motion.div variants={stagger} initial={reduce ? false : "hidden"} animate="show" className="space-y-6">
      {/* hero */}
      <motion.section variants={rise} className="relative overflow-hidden rounded-[var(--radius-card)] bg-primary p-6 text-primary-ink shadow-[var(--shadow)] sm:p-8">
        <Crescent className="pointer-events-none absolute -right-6 -top-6 h-40 w-40 text-gold opacity-25" />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">{t("tafseer.title")}</p>
            <h1 className="mt-1 font-display text-3xl font-semibold leading-tight sm:text-4xl">{t("tafseer.heroTitle")}</h1>
            <p className="mt-3 text-sm leading-relaxed opacity-90 sm:text-base">{t("tafseer.heroBody")}</p>
          </div>
          <LangSwitch className="border-primary-ink/30 bg-surface/95" />
        </div>
        <div className="relative mt-5 flex flex-wrap items-center gap-3">
          <button type="button" onClick={startSession} disabled={session === "busy"}
            className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-gold px-5 font-semibold text-[#1c2a24] hover:brightness-105 active:scale-[0.97] disabled:opacity-70">
            <span aria-hidden>⏱</span> {session === "busy" ? t("tafseer.sessionLoading") : t("tafseer.session")}
          </button>
          <span className="text-sm opacity-85">{t("tafseer.sessionHint")}</span>
        </div>
        {session === "error" && <p role="alert" className="relative mt-3 text-sm text-gold">{t("tafseer.sessionError")}</p>}
      </motion.section>

      <motion.p variants={rise} role="note" className={cx("rounded-xl border px-4 py-3 text-sm", online ? "border-line bg-surface-2 text-muted" : "border-gold/60 bg-gold-soft/40 text-ink")}>
        {online ? t("tafseer.liveNote") : t("tafseer.offlineNote")}
      </motion.p>

      <div className="grid gap-4 md:grid-cols-2">
        {/* continue learning */}
        <motion.div variants={rise}>
          <Card className="h-full">
            <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">{t("tafseer.continueTitle")}</h2>
            {lastRef ? (
              <Link href={passageHref(lastRef.surah, lastRef.from, lastRef.to)} className="flex min-h-14 items-center justify-between gap-3 rounded-xl hover:text-primary">
                <span>
                  <span className="block font-display text-xl font-semibold">{t("tafseer.surahLabel", { name: surahMeta(lastRef.surah)?.name ?? lastRef.surah })}</span>
                  <span className="block text-sm text-muted">{t("tafseer.ayahRange", { range: formatRef(lastRef.surah, lastRef.from, lastRef.to) })} · {last?.status === "learned" ? t("tafseer.continueLearned") : t("tafseer.continueInProgress")}</span>
                </span>
                <span aria-hidden className="text-2xl text-gold">→</span>
              </Link>
            ) : <p className="text-sm text-muted">{t("tafseer.continueEmpty")}</p>}
          </Card>
        </motion.div>

        {/* daily passage */}
        <motion.div variants={rise}>
          <Card className="h-full border-gold/40">
            <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gold">{t("tafseer.dailyTitle")}</h2>
            {dailyLesson ? (
              <Link href={passageHref(dailyLesson.surah, dailyLesson.from)} className="flex min-h-14 items-center justify-between gap-3 hover:text-primary">
                <span>
                  <span className="block font-display text-xl font-semibold">{t("tafseer.surahLabel", { name: surahMeta(dailyLesson.surah)?.name ?? dailyLesson.surah })}</span>
                  <span className="block text-sm text-muted">{t("tafseer.ayahRange", { range: formatRef(dailyLesson.surah, dailyLesson.from, dailyLesson.to) })} · {t("tafseer.dailyWithLesson")}</span>
                </span>
                <span aria-hidden className="text-2xl text-gold">→</span>
              </Link>
            ) : dailySurah && (
              dailyFirst ? (
                <Link href={passageHref(dailySurah, dailyFirst.from, dailyFirst.to)} className="flex min-h-14 items-center justify-between gap-3 hover:text-primary">
                  <span>
                    <span className="block font-display text-xl font-semibold">{t("tafseer.surahLabel", { name: surahMeta(dailySurah)?.name ?? dailySurah })}</span>
                    <span className="block text-sm text-muted">{t("tafseer.dailyOpening", { name: surahMeta(dailySurah)?.name ?? dailySurah })} · {t("tafseer.ayahRange", { range: formatRef(dailySurah, dailyFirst.from, dailyFirst.to) })}</span>
                  </span>
                  <span aria-hidden className="text-2xl text-gold">→</span>
                </Link>
              ) : dailyList.error ? (
                <Link href={`/tafseer/${dailySurah}`} className="flex min-h-14 items-center justify-between gap-3 hover:text-primary">
                  <span className="block font-display text-xl font-semibold">{t("tafseer.surahLabel", { name: surahMeta(dailySurah)?.name ?? dailySurah })}</span>
                  <span aria-hidden className="text-2xl text-gold">→</span>
                </Link>
              ) : <div className="space-y-2"><Skeleton className="h-6 w-1/2" /><Skeleton className="h-4 w-2/3" /></div>
            )}
          </Card>
        </motion.div>
      </div>

      {/* search */}
      <motion.section variants={rise} aria-labelledby="tf-search">
        <h2 id="tf-search" className="sr-only">{t("tafseer.searchLabel")}</h2>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} aria-label={t("tafseer.searchLabel")} placeholder={t("tafseer.searchPlaceholder")} className={cx(inputCls, "min-h-12 text-base")} />
        {topics.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label={t("tafseer.topics")}>
            {topics.map((tp) => (
              <button key={tp} type="button" aria-pressed={topic === tp} onClick={() => setTopic(topic === tp ? null : tp)}
                className={cx("min-h-11 rounded-full px-4 text-sm capitalize", topic === tp ? "bg-gold text-[#1c2a24]" : "border border-line text-muted hover:bg-surface-2")}>{tp}</button>
            ))}
          </div>
        )}
        {searching && (
          <div className="mt-4 space-y-4" aria-live="polite">
            {ref && (
              <Link href={ref.from ? passageHref(ref.surah, ref.from) : `/tafseer/${ref.surah}`} className="flex min-h-12 items-center justify-between rounded-2xl bg-primary-soft px-4 py-3 font-medium text-primary">
                <span>{t("tafseer.searchRef", { ref: ref.from ? `${surahMeta(ref.surah)?.name} ${formatRef(ref.surah, ref.from, ref.to ?? ref.from)}` : `${surahMeta(ref.surah)?.name} (${ref.surah})` })}</span><span aria-hidden>→</span>
              </Link>
            )}
            {surahHits.length > 0 && (
              <div>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">{t("tafseer.searchSurahs")}</h3>
                <ul className="grid gap-2 sm:grid-cols-2">
                  {surahHits.map((s) => (
                    <li key={s.number}><Link href={`/tafseer/${s.number}`} className="flex min-h-12 items-center gap-3 rounded-xl border border-line bg-surface px-3 py-2 hover:border-gold/60">
                      <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary-soft text-sm font-semibold text-primary">{s.number}</span>
                      <span><span className="block font-medium">{s.name}</span><span className="block text-xs text-muted">{s.meaning}</span></span>
                    </Link></li>
                  ))}
                </ul>
              </div>
            )}
            {lessonHits.length > 0 && (
              <div>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">{t("tafseer.searchLessons")}</h3>
                <ul className="grid gap-2 sm:grid-cols-2">
                  {lessonHits.map((l) => (
                    <li key={l.id}><Link href={passageHref(l.surah, l.from)} className="block min-h-12 rounded-xl border border-line bg-surface px-3 py-2 hover:border-gold/60">
                      <span className="block font-medium">{surahMeta(l.surah)?.name} {formatRef(l.surah, l.from, l.to)}</span>
                      <span className="block text-xs capitalize text-muted">{l.topics.join(" · ")}</span>
                    </Link></li>
                  ))}
                </ul>
              </div>
            )}
            {!ref && surahHits.length === 0 && lessonHits.length === 0 && <Empty title={t("tafseer.searchNone")} body={t("tafseer.searchNoneBody")} />}
          </div>
        )}
      </motion.section>

      <div className="grid gap-4 md:grid-cols-2">
        {/* progress */}
        <motion.div variants={rise}>
          <Card className="h-full">
            <h2 className="mb-3 font-display text-lg font-semibold">{t("tafseer.progressTitle")}</h2>
            <dl className="grid grid-cols-3 gap-3 text-center">
              {([[t("tafseer.learnedCount"), learning.learned.length], [t("tafseer.surahsStarted"), learnedBySurah.size], [t("tafseer.dueCount"), learning.due.length]] as const).map(([l, v]) => (
                <div key={l} className="rounded-xl bg-surface-2 p-3">
                  <dt className="text-[11px] leading-tight text-muted">{l}</dt>
                  <dd className="mt-1 font-display text-2xl font-semibold tabular-nums text-primary">{v}</dd>
                </div>
              ))}
            </dl>
            {learning.learned.length === 0 && <p className="mt-3 text-sm text-muted">{t("tafseer.progressEmpty")}</p>}
          </Card>
        </motion.div>

        {/* bookmarks */}
        <motion.div variants={rise}>
          <Card className="h-full">
            <h2 className="mb-3 font-display text-lg font-semibold">{t("tafseer.bookmarks")}</h2>
            {bookmarks.items.length === 0 ? <p className="text-sm text-muted">{t("tafseer.bookmarksEmpty")}</p> : (
              <ul className="divide-y divide-line">
                {bookmarks.items.slice(0, 8).map(({ row, ref: r }) => (
                  <li key={row.id} className="flex items-center gap-2">
                    <Link href={passageHref(r.surah, r.from, r.to)} className="flex min-h-12 flex-1 items-center gap-2 py-1 hover:text-primary">
                      <StarIcon filled className="h-4 w-4 text-gold" />
                      <span className="font-medium">{surahMeta(r.surah)?.name}</span>
                      <span className="text-sm text-muted">{formatRef(r.surah, r.from, r.to)}</span>
                    </Link>
                    <Button variant="ghost" className="min-w-11 px-3 text-xs" aria-label={`${t("tafseer.removeBookmark")}: ${formatRef(r.surah, r.from, r.to)}`} onClick={() => bookmarks.removeId(row.id)}>✕</Button>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </motion.div>
      </div>

      {/* browser */}
      <motion.section variants={rise} aria-labelledby="tf-browse">
        <h2 id="tf-browse" className="mb-3 font-display text-2xl font-semibold">{t("tafseer.browseTitle")}</h2>
        <SurahGrid learnedBySurah={learnedBySurah} />
      </motion.section>
    </motion.div>
  );
}
