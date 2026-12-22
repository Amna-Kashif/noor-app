"use client";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { dayKey, useMounted, useNow } from "@/client/hooks";
import { useSettings } from "@/client/settings";
import { remove, rowsOf, upsert, useRows } from "@/client/store";
import { DraftNote, LangSwitch } from "@/components/LangSwitch";
import { QuranPassage } from "@/components/QuranPassage";
import { Button, Card, PageHeader, Skeleton, cx, rise, stagger } from "@/components/ui";
import { SourceList, TypeLegend, TypeTag, TYPE_STYLE, typeKey } from "@/components/calendar/TypeTag";
import { hijriOf } from "@/lib/hijri";
import { pick, useT, type TKey } from "@/i18n";
import {
  ENTRY_TYPES, EVERY_MONTH, HADITH_NUMBERING_NOTE, MONTHS, MOON_SIGHTING, SECTIONS, monthByNumber, quizForMonth,
  type EntryType, type HijriMonth, type MonthEntry, type MonthQuizQ,
} from "@/content/months";

const favKey = (id: string) => `month:${id}`;

export default function MonthlyGuidancePage() {
  return <Suspense fallback={<GuidanceSkeleton />}><Guidance /></Suspense>;
}

function GuidanceSkeleton() {
  return <div className="space-y-4"><Skeleton className="h-16" /><Skeleton className="h-12" /><Skeleton className="h-40" /><Skeleton className="h-64" /></div>;
}

function Guidance() {
  const now = useNow(60_000);
  // useNow returns the epoch until its first effect runs — wait for the real clock.
  const mounted = useMounted() && now.getTime() > 0;
  const { t, lang } = useT();
  const adj = useSettings().hijriAdjustment ?? 0;
  const params = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const fromUrl = Number(params.get("month"));
  const current = mounted ? hijriOf(now, adj).month : 1;
  const month = Number.isInteger(fromUrl) && fromUrl >= 1 && fromUrl <= 12 ? fromUrl : current;
  const [filter, setFilter] = useState<EntryType | "all">("all");
  const [savedOnly, setSavedOnly] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);
  const favs = useRows<{ id: string; duaKey: string }>("duaFavorites");

  if (!mounted) return <GuidanceSkeleton />;
  const m = monthByNumber(month);
  const go = (n: number) => { setQuizOpen(false); router.replace(`${path}?month=${n}`, { scroll: false }); };
  const isFav = (id: string) => favs.some((f) => f.duaKey === favKey(id));
  const toggleFav = (id: string) => {
    const ex = rowsOf("duaFavorites").find((f) => f.duaKey === favKey(id));
    if (ex) remove("duaFavorites", ex.id); else upsert("duaFavorites", { duaKey: favKey(id), collection: "month" });
  };
  const visible = (e: MonthEntry) => (filter === "all" || e.type === filter) && (!savedOnly || isFav(e.id));
  const anyVisible = [...m.entries, ...EVERY_MONTH].some(visible);

  return (
    <>
      <PageHeader title={t("islamicCalendar.guidanceTitle")} arabicTitle="الأشهر الهجرية" subtitle={t("islamicCalendar.guidanceSubtitle")} action={<LangSwitch />} />
      {lang !== "en" && <DraftNote className="mb-4" />}

      <nav aria-label={t("islamicCalendar.chooseMonth")} className="mb-5 flex items-center gap-2">
        <Button variant="ghost" className="min-w-11 px-3" aria-label={monthByNumber(month === 1 ? 12 : month - 1).name} onClick={() => go(month === 1 ? 12 : month - 1)}>‹</Button>
        <div className="-mx-1 flex flex-1 snap-x gap-2 overflow-x-auto px-1 pb-1" role="radiogroup" aria-label={t("islamicCalendar.monthLabel")}>
          {MONTHS.map((mo) => {
            const on = mo.n === month;
            return (
              <button key={mo.n} type="button" role="radio" aria-checked={on} onClick={() => go(mo.n)}
                className={cx("relative min-h-11 shrink-0 snap-start rounded-full px-4 text-sm font-medium", on ? "text-primary-ink" : "border border-line text-muted hover:bg-surface-2 hover:text-ink")}>
                {on && <motion.span layoutId="guide-chip" className="absolute inset-0 rounded-full bg-primary" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                <span className="relative">{mo.name}{mo.n === current && <span aria-hidden className={cx("ms-1.5 inline-block h-1.5 w-1.5 rounded-full align-middle", on ? "bg-primary-ink" : "bg-gold")} />}</span>
              </button>
            );
          })}
        </div>
        <Button variant="ghost" className="min-w-11 px-3" aria-label={monthByNumber(month === 12 ? 1 : month + 1).name} onClick={() => go(month === 12 ? 1 : month + 1)}>›</Button>
      </nav>

      <AnimatePresence mode="wait">
        <motion.div key={m.n} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.3 }}>
          <MonthHero m={m} isCurrent={m.n === current} onQuiz={() => setQuizOpen(true)} />

          <AnimatePresence>{quizOpen && <QuizPanel key={`quiz-${m.n}`} m={m} onClose={() => setQuizOpen(false)} />}</AnimatePresence>

          <Card className="mt-5">
            <TypeLegend />
            <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label={t("islamicCalendar.filterLabel")}>
              {(["all", ...ENTRY_TYPES] as const).map((ty) => (
                <button key={ty} type="button" aria-pressed={filter === ty} onClick={() => setFilter(ty)}
                  className={cx("min-h-11 rounded-full px-3.5 text-sm font-medium", filter === ty ? "bg-ink text-bg" : ty === "all" ? "border border-line text-muted hover:bg-surface-2" : cx(TYPE_STYLE[ty].cls, "hover:brightness-95"))}>
                  {ty === "all" ? t("islamicCalendar.filterAll") : <><span aria-hidden>{TYPE_STYLE[ty].glyph} </span>{t(typeKey(ty))}</>}
                </button>
              ))}
              <label className="ms-auto flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-[var(--primary)]" checked={savedOnly} onChange={(e) => setSavedOnly(e.target.checked)} />{t("islamicCalendar.savedOnly")}</label>
            </div>
          </Card>

          {!anyVisible && <p className="mt-5 rounded-xl border border-dashed border-line p-6 text-center text-sm text-muted">{savedOnly ? t("islamicCalendar.savedEmpty") : t("common.emptyTitle")}</p>}

          {SECTIONS.map((sec) => {
            const items = m.entries.filter((e) => e.section === sec && visible(e));
            if (!items.length) return null;
            return (
              <section key={sec} className="mt-6" aria-labelledby={`sec-${sec}`}>
                <h2 id={`sec-${sec}`} className="font-display mb-3 text-xl font-semibold">{t(`islamicCalendar.sec_${sec}` as TKey)}</h2>
                <motion.ul variants={stagger} initial="hidden" animate="show" className="grid gap-4 lg:grid-cols-2">
                  {items.map((e) => <EntryCard key={e.id} e={e} fav={isFav(e.id)} onFav={() => toggleFav(e.id)} />)}
                </motion.ul>
              </section>
            );
          })}

          {EVERY_MONTH.some(visible) && (
            <section className="mt-6" aria-labelledby="sec-every">
              <h2 id="sec-every" className="font-display text-xl font-semibold">{t("islamicCalendar.everyMonth")}</h2>
              <p className="mb-3 text-sm text-muted">{t("islamicCalendar.everyMonthHint")}</p>
              <motion.ul variants={stagger} initial="hidden" animate="show" className="grid gap-4 lg:grid-cols-2">
                {EVERY_MONTH.filter(visible).map((e) => <EntryCard key={e.id} e={e} fav={isFav(e.id)} onFav={() => toggleFav(e.id)} />)}
              </motion.ul>
            </section>
          )}

          <div className="mt-8 grid gap-5 lg:grid-cols-2">
            <GoalsAndReflections m={m} />
            <Journey m={m} />
          </div>

          <Card className="mt-5 border-gold/60 bg-gold-soft/30">
            <h2 className="font-display text-base font-semibold">🌙 {pick(MOON_SIGHTING.title, lang)}</h2>
            <p className="mt-1 text-sm">{pick(MOON_SIGHTING.text, lang)}</p>
            <Link href="/settings" className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-primary underline">{t("islamicCalendar.adjustInSettings")}</Link>
          </Card>
          <p className="mt-4 text-xs text-muted">{pick(HADITH_NUMBERING_NOTE, lang)} {t("islamicCalendar.sourcesFooter")}</p>
        </motion.div>
      </AnimatePresence>
    </>
  );
}

function MonthHero({ m, isCurrent, onQuiz }: { m: HijriMonth; isCurrent: boolean; onQuiz: () => void }) {
  const { t, lang } = useT();
  return (
    <Card className="relative overflow-hidden">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-gold">{t("islamicCalendar.monthLabel")} {m.n} / 12{isCurrent ? ` · ${t("islamicCalendar.todayBadge")}` : ""}</p>
          <h2 className="font-display mt-1 text-3xl font-semibold">{m.name}</h2>
          <p lang="ar" className="arabic text-2xl text-gold">{m.arabic}</p>
          {m.sacred && <span className="mt-2 inline-block rounded-full bg-gold-soft px-2.5 py-0.5 text-xs font-semibold">{t("islamicCalendar.sacred")} · Quran 9:36</span>}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={onQuiz}>{t("islamicCalendar.quiz")}</Button>
          <Link href="/islamic-calendar" className="inline-flex min-h-11 items-center rounded-xl border border-line px-4 text-sm font-semibold hover:bg-surface-2">📅 {t("islamicCalendar.title")}</Link>
        </div>
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <div className="rounded-xl bg-surface-2 p-3">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">{t("islamicCalendar.meaning")}</p>
          <p className="mt-1 text-sm">{m.meaning ? pick(m.meaning, lang) : pick(m.meaningNote!, lang)}</p>
          {m.meaningSource && <p className="mt-1 text-xs italic text-muted">{m.meaningSource}</p>}
        </div>
        <div className="rounded-xl bg-surface-2 p-3">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">{t("common.editorial")}</p>
          <p className="mt-1 text-sm">{pick(m.summary, lang)}</p>
        </div>
      </div>
      {m.noSpecificVirtue && (
        <div role="note" className="mt-3 rounded-xl border border-dashed border-gold/70 p-3">
          <p className="text-sm font-semibold">{t("islamicCalendar.noVirtueTitle")}</p>
          <p className="mt-1 text-sm text-muted">{pick(m.noSpecificVirtue, lang)}</p>
        </div>
      )}
    </Card>
  );
}

function EntryCard({ e, fav, onFav }: { e: MonthEntry; fav: boolean; onFav: () => void }) {
  const { t, lang } = useT();
  const title = pick(e.title, lang);
  return (
    <motion.li variants={rise}>
      <Card className={cx("h-full", e.type === "cultural" && "border-dashed", e.type === "scholarlyDifference" && "border-gold/60")}>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <TypeTag type={e.type} />
            <h3 className="font-display mt-2 text-lg font-semibold">{title}</h3>
          </div>
          <button type="button" onClick={onFav} aria-pressed={fav} aria-label={fav ? t("islamicCalendar.unsaveEntry", { name: title }) : t("islamicCalendar.saveEntry", { name: title })}
            className={cx("min-h-11 min-w-11 rounded-lg text-xl hover:bg-surface-2", fav ? "text-gold" : "text-muted")}>{fav ? "★" : "☆"}</button>
        </div>
        <p className="mt-2 text-sm leading-relaxed">{pick(e.text, lang)}</p>
        <SourceList sources={e.sources} />
      </Card>
    </motion.li>
  );
}

function GoalsAndReflections({ m }: { m: HijriMonth }) {
  const { t, lang } = useT();
  const [open, setOpen] = useState<number | null>(null);
  return (
    <Card>
      <h2 className="font-display text-lg font-semibold">{t("islamicCalendar.goalsSection")}</h2>
      <p className="mb-3 text-xs text-muted">{t("islamicCalendar.editorialNote")}</p>
      <ul className="space-y-2 text-sm">
        {m.goals.map((g, i) => <li key={i} className="flex gap-2"><span aria-hidden className="text-gold">◇</span>{pick(g, lang)}</li>)}
      </ul>
      <Link href="/islamic-calendar" className="mt-2 inline-flex min-h-11 items-center text-sm font-medium text-primary">{t("islamicCalendar.goalsTitle", { month: m.name })} →</Link>
      <h3 className="font-display mt-4 text-base font-semibold">{t("islamicCalendar.reflections")}</h3>
      <ul className="mt-2 space-y-3">
        {m.reflections.map((r, i) => (
          <li key={i} className="rounded-xl border border-line p-3 text-sm">
            <p>{pick(r.text, lang)}</p>
            {r.dua && (
              <>
                <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)} className="mt-2 min-h-11 text-sm font-medium text-primary">
                  {open === i ? t("islamicCalendar.hideDua") : t("islamicCalendar.readDua")} · {t("islamicCalendar.duaRef", { ref: `${r.dua.surah}:${r.dua.from}${r.dua.to > r.dua.from ? `–${r.dua.to}` : ""}` })}
                </button>
                <AnimatePresence initial={false}>
                  {open === i && <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden"><div className="pt-2"><QuranPassage surah={r.dua.surah} from={r.dua.from} to={r.dua.to} translit /></div></motion.div>}
                </AnimatePresence>
              </>
            )}
          </li>
        ))}
      </ul>
    </Card>
  );
}

function Journey({ m }: { m: HijriMonth }) {
  const { t, lang } = useT();
  return (
    <Card>
      <h2 className="font-display mb-3 text-lg font-semibold">{t("islamicCalendar.journey")}</h2>
      <ol className="space-y-2">
        {m.journey.map((j, i) => (
          <li key={j.href + i}>
            <Link href={j.href} className="flex min-h-12 items-center gap-3 rounded-xl border border-line px-3 py-2 hover:bg-surface-2">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary-soft text-sm font-semibold text-primary">{i + 1}</span>
              <span className="flex-1 text-sm font-medium">{pick(j.label, lang)}</span>
              <span aria-hidden className="text-muted">→</span>
            </Link>
          </li>
        ))}
      </ol>
    </Card>
  );
}

function QuizPanel({ m, onClose }: { m: HijriMonth; onClose: () => void }) {
  const { t, lang } = useT();
  // A random set per month (the panel is keyed by month) and per "try again".
  const [qs, setQs] = useState<MonthQuizQ[]>(() => quizForMonth(m.n, 5));
  const [i, setI] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const q = qs[i];

  function check() {
    if (choice === null || checked) return;
    setChecked(true);
    if (choice === q.answer) setScore((s) => s + 1);
  }
  function next() {
    if (i + 1 < qs.length) { setI(i + 1); setChoice(null); setChecked(false); return; }
    setDone(true);
    upsert("quizAttempts", { day: dayKey(new Date()), kind: "calendar", score, total: qs.length });
  }
  function again() { setQs(quizForMonth(m.n, 5)); setI(0); setChoice(null); setChecked(false); setScore(0); setDone(false); }

  return (
    <motion.section initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden" aria-labelledby="quiz-title">
      <Card className="mt-5 border-primary/40">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 id="quiz-title" className="font-display text-lg font-semibold">{t("islamicCalendar.quiz")} · {m.name}</h2>
            <p className="text-xs text-muted">{t("islamicCalendar.quizIntro", { month: m.name })}</p>
          </div>
          <Button variant="ghost" className="min-w-11 px-2" aria-label={t("islamicCalendar.closeQuiz")} onClick={onClose}>✕</Button>
        </div>
        {done ? (
          <div className="mt-4 text-center" role="status">
            <p className="font-display text-3xl font-semibold">{t("islamicCalendar.quizScore", { a: score, b: qs.length })}</p>
            <p className="mt-1 text-sm text-muted">{t("islamicCalendar.quizSaved")}</p>
            <Button className="mt-4" onClick={again}>{t("islamicCalendar.quizAgain")}</Button>
          </div>
        ) : (
          <div className="mt-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">{t("islamicCalendar.questionOf", { a: i + 1, b: qs.length })}</p>
            <div className="mt-1 h-1 overflow-hidden rounded-full bg-line" aria-hidden><motion.div className="h-full bg-primary" animate={{ width: `${(i / qs.length) * 100}%` }} /></div>
            <fieldset className="mt-3">
              <legend className="font-medium">{pick(q.q, lang)}</legend>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {pick(q.options, lang).map((o, k) => {
                  const right = checked && k === q.answer, wrong = checked && k === choice && k !== q.answer;
                  return (
                    <label key={k} className={cx("flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm",
                      right ? "border-ok bg-primary-soft" : wrong ? "border-danger" : choice === k ? "border-primary" : "border-line hover:bg-surface-2", checked && "cursor-default")}>
                      <input type="radio" name={`q-${q.id}`} className="accent-[var(--primary)]" checked={choice === k} disabled={checked} onChange={() => setChoice(k)} />
                      {o}
                    </label>
                  );
                })}
              </div>
            </fieldset>
            <div aria-live="polite">
              {checked && (
                <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-3 rounded-xl bg-surface-2 p-3 text-sm">
                  <p className={cx("font-semibold", choice === q.answer ? "text-ok" : "text-danger")}>{choice === q.answer ? t("islamicCalendar.correct") : t("islamicCalendar.incorrect", { answer: pick(q.options, lang)[q.answer] })}</p>
                  <p className="mt-1">{pick(q.explanation, lang)}</p>
                  <p className="mt-1 text-xs text-muted">{t("islamicCalendar.source")}: {q.source}</p>
                </motion.div>
              )}
            </div>
            <div className="mt-4 flex justify-end">
              {!checked ? <Button onClick={check} disabled={choice === null}>{t("islamicCalendar.check")}</Button>
                : <Button onClick={next}>{i + 1 < qs.length ? t("islamicCalendar.next") : t("islamicCalendar.finish")}</Button>}
            </div>
          </div>
        )}
      </Card>
    </motion.section>
  );
}
