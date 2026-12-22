"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { dayKey, useMounted } from "@/client/hooks";
import { loadHadith, type HadithItem } from "@/client/hadith";
import { useLearning } from "@/client/learning";
import { remove, upsert, useRows, type Row } from "@/client/store";
import { Button, Card, Empty, PageHeader, Ring, Skeleton, cx, inputCls, rise, stagger } from "@/components/ui";
import { DraftNote, LangSwitch } from "@/components/LangSwitch";
import { ASMA, dayIndex, nameOfDay } from "@/content/asma";
import { PROPHETS } from "@/content/prophets";
import { dayRing } from "@/lib/habits";
import { addDays } from "@/lib/srs";
import { useT, type TKey } from "@/i18n";

interface Goal extends Row { frequency: "daily" | "weekly" | "monthly"; target: number; active: boolean }
interface Log extends Row { goalId: string; day: string; count: number }
interface Entry extends Row { day: string; kind: "reflection" | "gratitude" | "dua" | "goal"; body: string }
interface Attempt extends Row { day: string; kind: string; score: number; total: number }

const KINDS = ["reflection", "gratitude", "dua"] as const;
const KIND_KEY: Record<(typeof KINDS)[number], TKey> = { reflection: "journey.kindReflection", gratitude: "journey.kindGratitude", dua: "journey.kindDua" };

function DailyHadith() {
  const { t } = useT();
  const today = dayKey(new Date());
  const [h, setH] = useState<HadithItem | null | undefined>(undefined);
  useEffect(() => {
    let live = true;
    loadHadith("nawawi", 1).then((all) => { if (live) setH(all.length ? all[((dayIndex(today) % all.length) + all.length) % all.length] : null); }).catch(() => live && setH(null));
    return () => { live = false; };
  }, [today]);
  if (h === undefined) return <Skeleton className="h-40" />;
  if (!h) return <p className="text-sm text-muted">{t("journey.unavailable")} {t("journey.hadithOfflineHint")}</p>;
  return (
    <div className="space-y-3">
      {h.arabic && <p lang="ar" dir="rtl" className="arabic text-xl leading-loose">{h.arabic}</p>}
      {h.eng && <p className="text-sm leading-relaxed">{h.eng}</p>}
      <p className="text-xs text-muted">{t("journey.hadithSource", { n: h.number })}</p>
      <p className="text-xs text-muted">{h.grades.length ? t("journey.hadithGrades", { g: h.grades.join(", ") }) : t("journey.hadithNoGrade")}</p>
    </div>
  );
}

function Journal() {
  const { t } = useT();
  const entries = useRows<Entry>("journalEntries");
  const [kind, setKind] = useState<(typeof KINDS)[number]>("reflection");
  const [body, setBody] = useState("");
  const today = dayKey(new Date());
  const prompt = (`journey.pr${((dayIndex(today) % 7) + 7) % 7}`) as TKey;
  const sorted = useMemo(() => [...entries].sort((a, b) => String(b.createdAt ?? "").localeCompare(String(a.createdAt ?? "")) || b.day.localeCompare(a.day)), [entries]);
  function save() {
    const text = body.trim(); if (!text) return;
    upsert("journalEntries", { day: today, kind, body: text.slice(0, 10_000) }); setBody("");
  }
  return (
    <Card className="space-y-4">
      <div><h2 className="font-display text-lg font-semibold">{t("journey.journal")}</h2><p className="text-sm text-muted">{t("journey.journalHint")}</p></div>
      <div role="group" aria-label={t("journey.journal")} className="flex flex-wrap gap-2">
        {KINDS.map((k) => <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)} className={cx("min-h-10 rounded-full border px-4 text-sm", kind === k ? "border-primary bg-primary text-primary-ink" : "border-line text-muted hover:bg-surface-2")}>{t(KIND_KEY[k])}</button>)}
      </div>
      <p className="rounded-xl bg-primary-soft px-3 py-2 text-sm text-primary"><span className="font-medium">{t("journey.prompts")}: </span>{t(prompt)}</p>
      <label className="block"><span className="sr-only">{t(KIND_KEY[kind])}</span>
        <textarea className={cx(inputCls, "min-h-28 py-2")} value={body} maxLength={10_000} placeholder={t("journey.entryPlaceholder")} onChange={(e) => setBody(e.target.value)} /></label>
      <Button onClick={save} disabled={!body.trim()}>{t("journey.saveEntry")}</Button>
      {sorted.length === 0 ? <p className="text-sm text-muted">{t("journey.noEntries")}</p> : (
        <ul className="space-y-2">
          {sorted.slice(0, 30).map((e) => (
            <li key={e.id} className="rounded-xl border border-line p-3">
              <div className="mb-1 flex items-center justify-between gap-2 text-xs text-muted">
                <span>{e.day} · {e.kind === "goal" ? t("journey.kindReflection") : t(KIND_KEY[e.kind as (typeof KINDS)[number]] ?? "journey.kindReflection")}</span>
                <button type="button" onClick={() => remove("journalEntries", e.id)} className="min-h-8 rounded-lg px-2 hover:bg-surface-2" aria-label={t("journey.deleteEntry")}>✕</button>
              </div>
              <p className="whitespace-pre-wrap text-sm">{e.body}</p>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export default function JourneyPage() {
  const mounted = useMounted();
  const { t, lang } = useT();
  const goals = useRows<Goal>("habitGoals");
  const logs = useRows<Log>("habitLogs");
  const attempts = useRows<Attempt>("quizAttempts");
  const all = useLearning();
  if (!mounted) return <Skeleton className="h-96" />;

  const today = dayKey(new Date());
  const ring = dayRing(goals, logs, today);
  const weekAgo = addDays(today, -6);
  const quizWeek = attempts.filter((a) => a.day >= weekAgo).length;
  const count = (k: string) => all.learned.filter((r) => r.kind === k).length;
  const name = nameOfDay(today);
  const prophet = PROPHETS[((dayIndex(today) % PROPHETS.length) + PROPHETS.length) % PROPHETS.length];
  const nameMeaning = lang === "ur-Latn" ? name.ur : name.en;

  return (
    <>
      <PageHeader title={t("journey.title")} subtitle={t("journey.subtitle")} action={<LangSwitch />} />
      <motion.div variants={stagger} initial="hidden" animate="show" className="grid gap-5 lg:grid-cols-3">
        <motion.div variants={rise} className="lg:col-span-1">
          <Card className="flex h-full flex-col items-center gap-3 text-center">
            <h2 className="font-display text-lg font-semibold">{t("journey.goalsToday")}</h2>
            {ring.total ? (<>
              <Ring value={ring.pct} size={120} stroke={10} label={`${ring.met}/${ring.total}`} />
              <p className="text-sm text-muted">{t("journey.goalsMet", { a: ring.met, b: ring.total })}</p>
              <Link href="/daily-goals" className="min-h-11 rounded-xl border border-line px-4 py-2.5 text-sm font-medium text-primary hover:bg-surface-2">{t("journey.openGoals")}</Link>
            </>) : (<>
              <p className="text-sm text-muted">{t("journey.noGoals")}</p>
              <Link href="/daily-goals" className="min-h-11 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-ink">{t("journey.setGoals")}</Link>
            </>)}
          </Card>
        </motion.div>

        <motion.div variants={rise} className="lg:col-span-2">
          <Card className="h-full space-y-4">
            <h2 className="font-display text-lg font-semibold">{t("journey.progressTitle")}</h2>
            <div className="grid grid-cols-3 gap-3 text-center">
              {([["journey.tafseerPassages", count("tafseer")], ["journey.namesLearned", count("name")], ["journey.prophetsLearned", count("prophet")]] as [TKey, number][]).map(([k, n]) => (
                <div key={k} className="rounded-2xl bg-surface-2 p-3"><p className="font-display text-3xl font-semibold text-primary">{n}</p><p className="text-xs text-muted">{t(k)}</p></div>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line p-3">
              <div><p className="text-sm font-medium">{t("journey.dueTitle")}</p><p className="text-sm text-muted">{all.due.length ? t("journey.dueText", { n: all.due.length }) : t("journey.dueNone")}</p></div>
              <Link href="/memorize" className="min-h-11 rounded-xl border border-line px-4 py-2.5 text-sm font-medium text-primary hover:bg-surface-2">{t("journey.revise")}</Link>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line p-3">
              <div><p className="text-sm font-medium">{t("journey.quizzes")}</p><p className="text-sm text-muted">{attempts.length} · {t("journey.quizzesWeek", { n: quizWeek })}</p></div>
              <Link href="/quiz" className="min-h-11 rounded-xl border border-line px-4 py-2.5 text-sm font-medium text-primary hover:bg-surface-2">{t("journey.startQuiz")}</Link>
            </div>
          </Card>
        </motion.div>
      </motion.div>

      <h2 className="mb-3 mt-8 font-display text-xl font-semibold">{t("journey.dailyLearning")}</h2>
      <div className="grid gap-5 md:grid-cols-2">
        <Card className="space-y-2">
          <p className="text-xs font-medium uppercase tracking-wider text-gold">{t("journey.nameOfDay")} · {name.n}/{ASMA.length}</p>
          <p lang="ar" className="arabic text-4xl">{name.arabic}</p>
          <p className="font-display text-lg font-semibold">{name.translit}</p>
          <p className="text-sm text-muted">{nameMeaning}</p>
          {lang === "ur-Latn" && <DraftNote />}
          <Link href="/asma-ul-husna" className="inline-block min-h-11 py-2.5 text-sm font-medium text-primary">{t("journey.openName")} →</Link>
        </Card>
        <Card className="space-y-2">
          <p className="text-xs font-medium uppercase tracking-wider text-gold">{t("journey.prophetOfDay")}</p>
          <p lang="ar" className="arabic text-3xl">{prophet.arabic}</p>
          <p className="font-display text-lg font-semibold">{prophet.name}</p>
          <p className="text-sm text-muted">{prophet.title}</p>
          <Link href={`/stories/${prophet.id}`} className="inline-block min-h-11 py-2.5 text-sm font-medium text-primary">{t("journey.openProphet")} →</Link>
        </Card>
        <Card className="space-y-2 md:col-span-2">
          <p className="text-xs font-medium uppercase tracking-wider text-gold">{t("journey.hadithOfDay")}</p>
          <DailyHadith />
          <Link href="/ahadees" className="inline-block min-h-11 py-2.5 text-sm font-medium text-primary">{t("common.viewAll")} →</Link>
        </Card>
        <Card className="space-y-2 md:col-span-2">
          <p className="text-xs font-medium uppercase tracking-wider text-gold">{t("journey.tafseerOfDay")}</p>
          <Link href="/tafseer" className="inline-block min-h-11 py-2.5 text-sm font-medium text-primary">{t("journey.openTafseer")} →</Link>
        </Card>
      </div>

      <div className="mt-8"><Journal /></div>
      {goals.length === 0 && logs.length === 0 && all.items.length === 0 && attempts.length === 0 && <div className="mt-6"><Empty title={t("common.emptyTitle")} body={t("journey.noGoals")} /></div>}
    </>
  );
}
