"use client";
import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { dayKey, useMounted } from "@/client/hooks";
import { LangSwitch } from "@/components/LangSwitch";
import { Card, Empty, PageHeader, Ring, Skeleton, cx, inputCls } from "@/components/ui";
import { Flashcards } from "@/components/prophets/Flashcards";
import { LessonsDialog } from "@/components/prophets/LessonsDialog";
import { NameForms, ProphetCard } from "@/components/prophets/ProphetCard";
import { ProphetQuiz } from "@/components/prophets/ProphetQuiz";
import { useProphetState } from "@/components/prophets/use-prophet-state";
import { PROPHET_NAMES, UNNAMED_MESSENGERS_REF, matchesProphet, nextUnlearned, prophetName, prophetOfDay, refLabel, type ProphetName } from "@/content/prophet-names";
import { pick, useT, type TKey } from "@/i18n";

type Tab = "browse" | "memorise" | "quiz";
type Filter = "all" | "fav" | "learned" | "todo";

export default function ProphetsLearnPage() {
  const mounted = useMounted();
  const { t } = useT();
  const reduce = useReducedMotion();
  const st = useProphetState();
  const [tab, setTab] = useState<Tab>("browse");
  const [filter, setFilter] = useState<Filter>("all");
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const closeLessons = useCallback(() => setOpenId(null), []);

  const list = useMemo(() => PROPHET_NAMES.filter((p) => {
    if (!matchesProphet(p, q)) return false;
    if (filter === "fav") return st.favs.has(p.id);
    if (filter === "learned") return st.learned.has(p.id);
    if (filter === "todo") return !st.learned.has(p.id);
    return true;
  }), [q, filter, st.favs, st.learned]);

  if (!mounted) {
    return (
      <div aria-busy="true" className="space-y-4">
        <Skeleton className="h-16" /><Skeleton className="h-40" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-72" />)}</div>
      </div>
    );
  }

  const today = dayKey(new Date());
  const total = PROPHET_NAMES.length;
  const learnedCount = PROPHET_NAMES.filter((p) => st.learned.has(p.id)).length;
  const daily = prophetOfDay(today);
  const upNext = nextUnlearned(st.learned);
  const open = openId ? prophetName(openId) ?? null : null;

  const tabs: { id: Tab; label: TKey }[] = [{ id: "browse", label: "prophets.tabBrowse" }, { id: "memorise", label: "prophets.tabMemorise" }, { id: "quiz", label: "prophets.tabQuiz" }];
  const filters: { id: Filter; label: TKey }[] = [{ id: "all", label: "prophets.fAll" }, { id: "fav", label: "prophets.fFav" }, { id: "learned", label: "prophets.fLearned" }, { id: "todo", label: "prophets.fNotLearned" }];

  return (
    <>
      <Link href="/stories" className="inline-flex min-h-11 items-center text-sm text-primary">{t("prophets.back")}</Link>
      <PageHeader title={t("prophets.title")} arabicTitle="الأنبياء" subtitle={t("prophets.subtitle")} action={<LangSwitch />} />

      <div className="mb-6 grid gap-4 lg:grid-cols-3">
        <Card className="relative overflow-hidden lg:col-span-2">
          <div className="pattern pointer-events-none absolute inset-0 opacity-40" aria-hidden />
          <div className="relative flex flex-wrap items-center gap-5">
            <Ring value={learnedCount / total} size={104} label={`${learnedCount}/${total}`} sub={t("prophets.progress")} />
            <div className="min-w-0 flex-1 space-y-2">
              <h2 className="font-display text-lg font-semibold">{t("prophets.introTitle")}</h2>
              <p className="text-sm leading-relaxed">{t("prophets.intro")}</p>
              <p className="text-sm leading-relaxed text-muted">
                {t("prophets.introNote")}{" "}
                <Link href={`/quran/${UNNAMED_MESSENGERS_REF.surah}#a${UNNAMED_MESSENGERS_REF.from}`} className="font-medium text-primary underline-offset-2 hover:underline">
                  {t("prophets.readRef", { ref: `Quran ${refLabel(UNNAMED_MESSENGERS_REF)}` })}
                </Link>
              </p>
              <p className="text-xs text-muted">{t("prophets.progressOf", { n: learnedCount, total })} · {t("prophets.dueCount", { n: st.due.length })}</p>
            </div>
          </div>
        </Card>

        <Card className="flex flex-col gap-3 border-gold/60">
          <div>
            <h2 className="font-display text-lg font-semibold">{t("prophets.today")}</h2>
            <p className="text-xs text-muted">{t("prophets.todayHint")}</p>
          </div>
          <TodayRow p={daily} onOpen={() => setOpenId(daily.id)} />
          {upNext ? (
            upNext.id !== daily.id && (
              <div>
                <p className="mb-1 text-xs font-medium uppercase tracking-wide text-muted">{t("prophets.nextUnlearned")}</p>
                <TodayRow p={upNext} onOpen={() => setOpenId(upNext.id)} />
              </div>
            )
          ) : <p className="text-sm text-primary">{t("prophets.allLearned", { total })}</p>}
        </Card>
      </div>

      <div role="tablist" aria-label={t("prophets.tabsLabel")} className="mb-5 inline-flex rounded-2xl border border-line bg-surface p-1">
        {tabs.map((x) => (
          <button key={x.id} id={`tab-${x.id}`} type="button" role="tab" aria-selected={tab === x.id} aria-controls={`panel-${x.id}`} onClick={() => setTab(x.id)}
            className={cx("relative min-h-11 rounded-xl px-4 text-sm font-semibold", tab === x.id ? "text-primary-ink" : "text-muted hover:text-ink")}>
            {tab === x.id && <motion.span layoutId="prophet-tab" className="absolute inset-0 rounded-xl bg-primary" transition={{ duration: reduce ? 0 : 0.25 }} aria-hidden />}
            <span className="relative">{t(x.label)}</span>
          </button>
        ))}
      </div>

      <div id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`}>
        {tab === "browse" && (
          <>
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("prophets.searchPh")} aria-label={t("prophets.searchLabel")} className={cx(inputCls, "sm:max-w-md")} />
              <div role="radiogroup" aria-label={t("prophets.filterLabel")} className="flex flex-wrap gap-1.5">
                {filters.map((f) => (
                  <button key={f.id} type="button" role="radio" aria-checked={filter === f.id} onClick={() => setFilter(f.id)}
                    className={cx("min-h-11 rounded-full border px-3.5 text-sm", filter === f.id ? "border-primary bg-primary text-primary-ink" : "border-line text-muted hover:text-ink")}>{t(f.label)}</button>
                ))}
              </div>
            </div>
            <p className="sr-only" aria-live="polite">{t("prophets.count", { n: list.length })}</p>

            {list.length === 0 ? (
              q.trim() ? (
                <Empty title={t("prophets.noResults", { q: q.trim() })} body="" action={<button type="button" onClick={() => setQ("")} className="min-h-11 rounded-xl px-4 text-sm font-semibold text-primary">{t("prophets.clearSearch")}</button>} />
              ) : (
                <Empty
                  title={t(filter === "fav" ? "prophets.noFav" : filter === "learned" ? "prophets.noLearned" : "prophets.noneLeft")}
                  body={t(filter === "fav" ? "prophets.noFavBody" : filter === "learned" ? "prophets.noLearnedBody" : "prophets.noneLeftBody")}
                  action={<button type="button" onClick={() => setFilter("all")} className="min-h-11 rounded-xl px-4 text-sm font-semibold text-primary">{t("prophets.showAll")}</button>} />
              )
            ) : (
              <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {list.map((p, i) => (
                  <motion.li key={p.id} initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reduce ? 0 : Math.min(i, 8) * 0.03 }}>
                    <ProphetCard p={p} fav={st.favs.has(p.id)} learned={st.learned.has(p.id)}
                      onFav={() => st.toggleFav(p.id)} onLessons={() => setOpenId(p.id)} onLearned={(v) => st.toggleLearned(p.id, v)} />
                  </motion.li>
                ))}
              </ul>
            )}
          </>
        )}
        {tab === "memorise" && <Flashcards due={st.due} today={today} />}
        {tab === "quiz" && <ProphetQuiz key={today} today={today} />}
      </div>

      <p className="mt-8 text-xs text-muted">{t("prophets.storyNote")}</p>

      <LessonsDialog p={open} fav={open ? st.favs.has(open.id) : false} learned={open ? st.learned.has(open.id) : false}
        onFav={() => open && st.toggleFav(open.id)} onLearned={(v) => open && st.toggleLearned(open.id, v)} onClose={closeLessons} />
    </>
  );
}

function TodayRow({ p, onOpen }: { p: ProphetName; onOpen: () => void }) {
  const { t, lang } = useT();
  return (
    <div className="rounded-2xl border border-line p-3">
      <NameForms p={p} />
      <p className="mt-1 text-sm text-primary">{pick(p.title, lang)}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <button type="button" onClick={onOpen} className="min-h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-ink hover:brightness-110">{t("prophets.lessons")}</button>
        <Link href={`/stories/${p.storyId}`} className="inline-flex min-h-11 items-center rounded-xl border border-line px-4 text-sm font-semibold hover:bg-surface-2">{t("prophets.readStory")}</Link>
      </div>
    </div>
  );
}
