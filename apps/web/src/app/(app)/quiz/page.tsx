"use client";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { dayKey, useMounted } from "@/client/hooks";
import { recordReview } from "@/client/learning";
import { upsert, useRows, type Row } from "@/client/store";
import { Button, Card, PageHeader, Skeleton, cx } from "@/components/ui";
import { DraftNote, LangSwitch } from "@/components/LangSwitch";
import { daySeed } from "@/content/asma";
import { bankFor, bankSize, dailyChallenge, type BankItem, type QuizCategory } from "@/content/quiz-bank";
import { pick, useT, type TKey } from "@/i18n";

interface Attempt extends Row { day: string; kind: string; score: number; total: number }
const CATS: { id: Exclude<QuizCategory, "daily">; title: TKey; text: TKey }[] = [
  { id: "names", title: "quiz.catNames", text: "quiz.catNamesText" },
  { id: "prophets", title: "quiz.catProphets", text: "quiz.catProphetsText" },
  { id: "calendar", title: "quiz.catCalendar", text: "quiz.catCalendarText" },
  { id: "tafseer", title: "quiz.catTafseer", text: "quiz.catTafseerText" },
];

function Runner({ items, kind, onExit }: { items: BankItem[]; kind: string; onExit: () => void }) {
  const { t, lang } = useT();
  const [i, setI] = useState(0);
  const [sel, setSel] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const item = items[i];
  const q = item?.q;

  function check(idx: number) {
    if (sel !== null) return;
    setSel(idx);
    const ok = idx === q.answer;
    if (ok) setScore((s) => s + 1);
    if (item.review) recordReview(item.review.kind, item.review.key, ok);
  }
  function next() {
    if (i + 1 < items.length) { setI(i + 1); setSel(null); return; }
    upsert("quizAttempts", { day: dayKey(new Date()), kind, score, total: items.length });
    setDone(true);
  }

  if (done) return (
    <Card className="space-y-4 text-center">
      <h2 className="font-display text-2xl font-semibold">{t("quiz.resultTitle")}</h2>
      <p className="font-display text-5xl font-semibold text-primary">{score}/{items.length}</p>
      <p>{t("quiz.resultLine", { a: score, b: items.length })}</p>
      <p className="text-sm text-muted">{t("quiz.resultKind")}</p>
      <Button onClick={onExit}>{t("quiz.back")}</Button>
    </Card>
  );
  const options = pick(q.options, lang);
  return (
    <Card className="space-y-4">
      <div className="flex items-center justify-between text-sm text-muted"><span>{t("quiz.question", { a: i + 1, b: items.length })}</span><button type="button" onClick={onExit} className="min-h-10 px-2 hover:text-ink">✕ {t("common.close")}</button></div>
      <div className="h-1.5 rounded-full bg-line" aria-hidden><div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(i / items.length) * 100}%` }} /></div>
      <h2 className="font-display text-xl font-semibold">{pick(q.q, lang)}</h2>
      {lang !== "en" && <DraftNote />}
      <ul className="space-y-2" role="radiogroup" aria-label={pick(q.q, lang)}>
        {options.map((o, idx) => {
          const state = sel === null ? "" : idx === q.answer ? "border-primary bg-primary-soft" : idx === sel ? "border-gold bg-gold-soft/40" : "opacity-60";
          return (
            <li key={idx}><button type="button" role="radio" aria-checked={sel === idx} disabled={sel !== null} onClick={() => check(idx)}
              className={cx("flex min-h-12 w-full items-center gap-3 rounded-xl border border-line px-4 py-2 text-left", sel === null && "hover:bg-surface-2", state)}>
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-line text-xs">{String.fromCharCode(65 + idx)}</span><span>{o}</span>
              {sel !== null && idx === q.answer && <span className="ml-auto text-primary" aria-hidden>✓</span>}
            </button></li>
          );
        })}
      </ul>
      <AnimatePresence>
        {sel !== null && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-2 rounded-xl bg-surface-2 p-4 text-sm" role="status">
            <p className="font-medium">{sel === q.answer ? t("quiz.correct") : t("quiz.incorrect")}</p>
            <p><span className="font-medium">{t("quiz.explanation")}: </span>{pick(q.explanation, lang)}</p>
            <p className="text-xs text-muted">{t("quiz.sourceLabel")}: {q.source}</p>
            <Button onClick={next}>{i + 1 < items.length ? t("quiz.next") : t("quiz.finish")}</Button>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}

export default function QuizPage() {
  const mounted = useMounted();
  const { t } = useT();
  const attempts = useRows<Attempt>("quizAttempts");
  const [run, setRun] = useState<{ items: BankItem[]; kind: string; key: number } | null>(null);
  const today = dayKey(new Date());
  const seed = useMemo(() => daySeed(today), [today]);
  if (!mounted) return <Skeleton className="h-96" />;

  const daily = attempts.filter((a) => a.kind === "daily" && a.day === today).sort((a, b) => String(b.createdAt ?? "").localeCompare(String(a.createdAt ?? "")))[0];
  const start = (items: BankItem[], kind: string) => setRun({ items, kind, key: Date.now() });
  const recent = [...attempts].sort((a, b) => b.day.localeCompare(a.day) || String(b.createdAt ?? "").localeCompare(String(a.createdAt ?? ""))).slice(0, 8);

  return (
    <>
      <PageHeader title={t("quiz.title")} subtitle={t("quiz.subtitle")} action={<LangSwitch />} />
      {run ? <Runner key={run.key} items={run.items} kind={run.kind} onExit={() => setRun(null)} /> : (
        <div className="space-y-6">
          <Card className="flex flex-wrap items-center justify-between gap-4 bg-primary-soft">
            <div><h2 className="font-display text-lg font-semibold">{t("quiz.daily")}</h2><p className="text-sm text-muted">{daily ? t("quiz.dailyDone", { a: daily.score, b: daily.total }) : t("quiz.dailyText")}</p></div>
            <Button onClick={() => start(dailyChallenge(seed), "daily")}>{daily ? t("quiz.dailyRetry") : t("quiz.start")}</Button>
          </Card>
          <div className="grid gap-4 sm:grid-cols-2">
            {CATS.map((c) => { const n = bankSize(c.id); return (
              <Card key={c.id} className="flex flex-col gap-3">
                <div><h2 className="font-display text-lg font-semibold">{t(c.title)}</h2><p className="text-sm text-muted">{t(c.text)}</p></div>
                <p className="text-xs text-muted">{n ? t("quiz.questions", { n }) : t("quiz.noneYet")}</p>
                <Button className="mt-auto self-start" disabled={!n} onClick={() => start(bankFor(c.id, (seed ^ Math.imul(attempts.length, 2654435761)) >>> 0), c.id)}>{t("quiz.start")}</Button>
              </Card>); })}
          </div>
          <Card className="space-y-2">
            <h2 className="font-display text-lg font-semibold">{t("quiz.history")}</h2>
            {recent.length === 0 ? <p className="text-sm text-muted">{t("quiz.noHistory")}</p> : (
              <ul className="divide-y divide-line text-sm">{recent.map((a) => <li key={a.id} className="flex justify-between py-2"><span>{a.day} · {a.kind}</span><span className="font-medium">{a.score}/{a.total}</span></li>)}</ul>
            )}
          </Card>
        </div>
      )}
    </>
  );
}
