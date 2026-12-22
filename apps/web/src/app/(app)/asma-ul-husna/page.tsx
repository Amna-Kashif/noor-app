"use client";
import { useCallback, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import { dayKey, useMounted } from "@/client/hooks";
import { useLearning } from "@/client/learning";
import { DraftNote, LangSwitch } from "@/components/LangSwitch";
import { Button, Card, Empty, PageHeader, Ring, Skeleton, cx, inputCls } from "@/components/ui";
import { AsmaQuiz } from "@/components/asma/AsmaQuiz";
import { Flashcards, type FlashDir } from "@/components/asma/Flashcards";
import { NameBody, NameDetail } from "@/components/asma/NameDetail";
import { NameTile } from "@/components/asma/NameTile";
import { Tag, meaningOf, promptKey, useAsmaFavs } from "@/components/asma/shared";
import { ASMA, ASMA_SOURCE, asmaByNumber, buildAsmaQuiz, dayIndex, daySeed, nameOfDay, nextUnlearned, searchAsma, type AsmaName } from "@/content/asma";
import { shuffle } from "@/lib/srs";
import { useT, type TKey } from "@/i18n";

type Tab = "browse" | "learn" | "flash" | "quiz";
type Deck = "due" | "learned" | "all";
const TABS: { key: Tab; label: TKey }[] = [
  { key: "browse", label: "asma.tabBrowse" }, { key: "learn", label: "asma.tabLearn" },
  { key: "flash", label: "asma.tabFlash" }, { key: "quiz", label: "asma.tabQuiz" },
];

export default function AsmaPage() {
  const mounted = useMounted();
  const { t, lang } = useT();
  const learning = useLearning("name");
  const favs = useAsmaFavs();
  const [tab, setTab] = useState<Tab>("browse");
  const [q, setQ] = useState("");
  const [onlyFav, setOnlyFav] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const [deck, setDeck] = useState<Deck>("learned");
  const [dir, setDir] = useState<FlashDir>("ar2meaning");
  const [session, setSession] = useState(0);
  const tabsRef = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(null), []);

  const day = mounted ? dayKey(new Date()) : "2000-01-01";
  const learnedSet = useMemo(() => new Set(learning.learned.map((r) => Number(r.itemKey)).filter((n) => n >= 1 && n <= 99)), [learning.learned]);
  const dueNames = useMemo(() => learning.due.map((r) => asmaByNumber(Number(r.itemKey))).filter((a): a is AsmaName => !!a), [learning.due]);
  const memorisedCount = useMemo(() => learning.memorised.filter((r) => asmaByNumber(Number(r.itemKey))).length, [learning.memorised]);
  const list = useMemo(() => searchAsma(q).filter((a) => !onlyFav || favs.has(a.n)), [q, onlyFav, favs]);
  const quizItems = useMemo(() => buildAsmaQuiz((daySeed(day) + session * 7907) >>> 0), [day, session]);
  const deckNames = useMemo(() => {
    const base = deck === "due" ? dueNames : deck === "learned" ? ASMA.filter((a) => learnedSet.has(a.n)) : [...ASMA];
    return shuffle(base, (daySeed(day) + session) >>> 0);
    // the deck is fixed for a session so answering a card (which changes due/learned) doesn't reshuffle it
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deck, day, session]);

  if (!mounted) {
    return (
      <div className="space-y-4" aria-busy="true" aria-label={t("common.loading")}>
        <Skeleton className="h-16 w-2/3" />
        <div className="grid gap-4 md:grid-cols-3"><Skeleton className="h-44" /><Skeleton className="h-44" /><Skeleton className="h-44" /></div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="h-40" />)}</div>
      </div>
    );
  }

  const today = nameOfDay(day);
  const next = nextUnlearned(learnedSet);
  const openName = open ? asmaByNumber(open) ?? null : null;
  const reviseNow = () => { setDeck("due"); setTab("flash"); setSession((s) => s + 1); tabsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }); };
  const recent = [...learning.learned].sort((a, b) => (b.learnedAt ?? "").localeCompare(a.learnedAt ?? "")).slice(0, 6).map((r) => asmaByNumber(Number(r.itemKey))).filter((a): a is AsmaName => !!a);

  return (
    <>
      <PageHeader title={t("asma.title")} subtitle={t("asma.subtitle")} action={<LangSwitch />} />

      <motion.div className="grid gap-4 md:grid-cols-3" initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }}>
        <motion.div variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }}>
          <Card className="flex h-full items-center gap-4">
            <Ring value={learnedSet.size / 99} label={`${learnedSet.size}`} sub={t("asma.progressSub")} size={96} />
            <div className="text-sm">
              <p className="font-semibold">{t("asma.learnedOf", { a: learnedSet.size, b: 99 })}</p>
              <p className="mt-1 text-muted">{t("asma.memorised", { n: memorisedCount })}</p>
              <p className="mt-1 text-muted">{t("common.favourites")}: {favs.size}</p>
            </div>
          </Card>
        </motion.div>

        <motion.div variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }}>
          <Card className="relative h-full overflow-hidden bg-gradient-to-br from-primary-soft/60 to-surface">
            <p className="text-xs font-semibold uppercase tracking-wide text-gold">{t("asma.nameOfDay")}</p>
            <button type="button" onClick={() => setOpen(today.n)} className="mt-1 block w-full text-left" aria-label={t("asma.openName", { name: `${today.translit.trim()} — ${today.en}` })}>
              <span lang="ar" dir="rtl" className="arabic block text-right text-4xl leading-[1.7]">{today.arabic}</span>
              <span className="block font-display text-lg font-semibold text-primary">{today.n}. {today.translit.trim()}</span>
              <span className="block text-sm text-muted">{meaningOf(today, lang)}</span>
            </button>
          </Card>
        </motion.div>

        <motion.div variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }}>
          <Card className="h-full">
            <div className="flex flex-wrap items-center gap-2"><p className="text-xs font-semibold uppercase tracking-wide text-gold">{t("asma.reflectionTitle")}</p><Tag kind="editorial" /></div>
            <p className="mt-2 font-display text-lg leading-snug">{t(promptKey(dayIndex(day)), { meaning: meaningOf(today, lang) })}</p>
            <p className="mt-2 text-xs text-muted">{t("asma.reflectNote")}</p>
          </Card>
        </motion.div>
      </motion.div>

      {lang === "ur-Latn" && <DraftNote className="mt-4" />}

      <Card className="mt-4" aria-labelledby="asma-due">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="asma-due" className="font-display text-lg font-semibold">{t("asma.dueTitle")}</h2>
            <p className="text-sm text-muted">{dueNames.length ? t("asma.dueBody", { n: dueNames.length }) : t("asma.dueNone")}</p>
          </div>
          {dueNames.length > 0 && <Button onClick={reviseNow}>{t("asma.reviseNow")}</Button>}
        </div>
        {dueNames.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-2">
            {dueNames.slice(0, 12).map((a) => (
              <li key={a.n}><button type="button" onClick={() => setOpen(a.n)} className="min-h-11 rounded-full border border-line px-3 text-sm hover:bg-surface-2">{a.n}. {a.translit.trim()}</button></li>
            ))}
            {dueNames.length > 12 && <li className="self-center text-sm text-muted">+{dueNames.length - 12}</li>}
          </ul>
        )}
      </Card>

      <div className="mt-4 grid gap-3 text-xs text-muted md:grid-cols-2">
        <p role="note" className="rounded-xl border border-line bg-surface-2 px-3 py-2">🔇 {t("asma.audioNote")}</p>
        <p role="note" className="rounded-xl border border-line bg-surface-2 px-3 py-2">
          {t("asma.sourceNote", { source: ASMA_SOURCE.name })}{" "}
          <a href={ASMA_SOURCE.url} target="_blank" rel="noopener noreferrer" className="text-primary underline-offset-2 hover:underline">{t("asma.viewSource")}</a>. {t("asma.licenceNote")}
          {lang === "ur-Latn" && <> {t("asma.urNote")}</>}
        </p>
      </div>

      <div ref={tabsRef} className="mt-6 mb-4 flex scroll-mt-20 flex-wrap gap-2" role="tablist" aria-label={t("asma.modes")}>
        {TABS.map((x) => (
          <button key={x.key} type="button" role="tab" id={`asma-tab-${x.key}`} aria-selected={tab === x.key} aria-controls="asma-panel" onClick={() => setTab(x.key)}
            className={cx("min-h-11 rounded-full px-4 text-sm font-medium", tab === x.key ? "bg-primary text-primary-ink" : "border border-line text-muted hover:bg-surface-2")}>{t(x.label)}</button>
        ))}
      </div>

      <div id="asma-panel" role="tabpanel" aria-labelledby={`asma-tab-${tab}`}>
        {tab === "browse" && (
          <>
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("asma.searchPlaceholder")} aria-label={t("asma.searchLabel")} className={cx(inputCls, "max-w-md flex-1")} />
              <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-[var(--primary)]" checked={onlyFav} onChange={(e) => setOnlyFav(e.target.checked)} />{t("common.favouritesOnly")}</label>
              <span className="text-sm text-muted" aria-live="polite">{t("asma.results", { n: list.length })}</span>
            </div>
            {list.length === 0 ? (
              onlyFav && !q ? <Empty title={t("asma.noFavs")} body={t("asma.noFavsBody")} /> : <Empty title={t("asma.noResults", { q })} body={t("asma.noResultsBody")} />
            ) : (
              <ul className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {list.map((a, i) => (
                  <motion.li key={a.n} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 12) * 0.03, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}>
                    <NameTile a={a} isFav={favs.has(a.n)} learned={learnedSet.has(a.n)} onOpen={() => setOpen(a.n)} />
                  </motion.li>
                ))}
              </ul>
            )}
          </>
        )}

        {tab === "learn" && (
          <div className="grid gap-4 lg:grid-cols-[1fr_18rem]">
            <Card>
              <h2 className="font-display text-xl font-semibold">{t("asma.learnTitle")}</h2>
              <p className="mt-1 text-sm text-muted">{t("asma.learnBody")}</p>
              {next ? (
                <div className="mt-4">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gold">{t("asma.learnNext")}</p>
                  <NameBody key={next.n} a={next} isFav={favs.has(next.n)} learned={learnedSet.has(next.n)} />
                </div>
              ) : (
                <div className="mt-4"><Empty title={t("asma.allLearned")} body={t("asma.allLearnedBody")} action={<Button onClick={() => setTab("quiz")}>{t("common.startQuiz")}</Button>} /></div>
              )}
            </Card>
            <Card className="h-fit">
              <div className="flex justify-center"><Ring value={learnedSet.size / 99} label={`${learnedSet.size}/99`} sub={t("asma.progressSub")} size={120} tone="gold" /></div>
              {recent.length > 0 && (
                <>
                  <h3 className="mt-4 text-sm font-semibold">{t("asma.recentlyLearned")}</h3>
                  <ul className="mt-2 space-y-1">
                    {recent.map((a) => (
                      <li key={a.n}><button type="button" onClick={() => setOpen(a.n)} className="flex min-h-11 w-full items-center justify-between gap-2 rounded-xl px-2 text-left text-sm hover:bg-surface-2">
                        <span>{a.n}. {a.translit.trim()}</span><span lang="ar" className="arabic text-xl">{a.arabic}</span>
                      </button></li>
                    ))}
                  </ul>
                </>
              )}
            </Card>
          </div>
        )}

        {tab === "flash" && (
          <div className="mx-auto max-w-xl">
            <div className="mb-4 flex flex-wrap gap-4">
              <fieldset>
                <legend className="mb-1 text-xs font-medium text-muted">{t("asma.deck")}</legend>
                <div className="flex flex-wrap gap-2">
                  {([["due", t("asma.deckDue", { n: dueNames.length })], ["learned", t("asma.deckLearned", { n: learnedSet.size })], ["all", t("asma.deckAll")]] as [Deck, string][]).map(([k, l]) => (
                    <button key={k} type="button" aria-pressed={deck === k} onClick={() => { setDeck(k); setSession((s) => s + 1); }}
                      className={cx("min-h-11 rounded-full px-3 text-sm", deck === k ? "bg-primary text-primary-ink" : "border border-line text-muted hover:bg-surface-2")}>{l}</button>
                  ))}
                </div>
              </fieldset>
              <fieldset>
                <legend className="mb-1 text-xs font-medium text-muted">{t("asma.direction")}</legend>
                <div className="flex flex-wrap gap-2">
                  {([["ar2meaning", t("asma.dirArToMeaning")], ["meaning2ar", t("asma.dirMeaningToAr")]] as [FlashDir, string][]).map(([k, l]) => (
                    <button key={k} type="button" aria-pressed={dir === k} onClick={() => { setDir(k); setSession((s) => s + 1); }}
                      className={cx("min-h-11 rounded-full px-3 text-sm", dir === k ? "bg-primary text-primary-ink" : "border border-line text-muted hover:bg-surface-2")}>{l}</button>
                  ))}
                </div>
              </fieldset>
            </div>
            <Flashcards key={`${deck}-${dir}-${session}`} deck={deckNames} dir={dir} onRestart={() => setSession((s) => s + 1)} />
          </div>
        )}

        {tab === "quiz" && (
          <div className="mx-auto max-w-2xl">
            <p className="mb-3 text-sm text-muted">{t("asma.quizIntro")}</p>
            <AsmaQuiz key={`${day}-${session}`} items={quizItems} day={day} onRestart={() => setSession((s) => s + 1)} />
          </div>
        )}
      </div>

      <NameDetail a={openName} isFav={openName ? favs.has(openName.n) : false} learned={openName ? learnedSet.has(openName.n) : false} onClose={close} />
    </>
  );
}
