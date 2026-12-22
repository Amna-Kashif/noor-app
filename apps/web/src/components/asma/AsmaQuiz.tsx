"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { recordReview } from "@/client/learning";
import { upsert } from "@/client/store";
import { DraftNote } from "@/components/LangSwitch";
import { Button, Card, Ring, cx } from "@/components/ui";
import { useT } from "@/i18n";
import { ASMA_SOURCE, asmaByNumber, type AsmaQuizItem } from "@/content/asma";
import { Tag, meaningOf } from "./shared";

/** 10-question multiple choice. On finish the attempt is saved and every answered name is rescheduled. */
export function AsmaQuiz({ items, day, onRestart }: { items: AsmaQuizItem[]; day: string; onRestart: () => void }) {
  const { t, lang } = useT();
  const [idx, setIdx] = useState(0);
  const [picks, setPicks] = useState<(number | null)[]>(() => items.map(() => null));
  const [done, setDone] = useState(false);

  const score = picks.filter((p, i) => p !== null && p === items[i].answer).length;
  const finish = () => {
    if (done) return;
    upsert("quizAttempts", { day, kind: "names", score, total: items.length });
    items.forEach((q, i) => { if (picks[i] !== null) recordReview("name", String(q.n), picks[i] === q.answer); });
    setDone(true);
  };

  if (done) {
    return (
      <Card className="flex flex-col items-center gap-3 text-center" role="status">
        <Ring value={score / items.length} label={`${score}/${items.length}`} />
        <h3 className="font-display text-xl font-semibold">{t("asma.quizDone")}</h3>
        <p className="text-sm">{t("common.score", { a: score, b: items.length })}</p>
        <p className="max-w-sm text-sm text-muted">{t("asma.quizSaved")}</p>
        <Button onClick={() => { setIdx(0); setPicks(items.map(() => null)); setDone(false); onRestart(); }}>{t("asma.quizRestart")}</Button>
      </Card>
    );
  }

  const q = items[idx];
  const a = asmaByNumber(q.n)!;
  const pick = picks[idx];
  const answered = pick !== null;
  const label = (n: number) => { const o = asmaByNumber(n)!; return q.dir === "ar2meaning" ? meaningOf(o, lang) : null; };
  const last = idx === items.length - 1;

  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-sm text-muted">
        <span>{t("asma.question", { a: idx + 1, b: items.length })}</span>
        <span className="tabular-nums">{t("common.score", { a: score, b: items.length })}</span>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={q.id + idx} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.25 }}>
          <Card>
            {q.dir === "ar2meaning" ? (
              <div className="text-center">
                <h3 className="text-sm font-medium text-muted">{t("asma.qMeaning")}</h3>
                <p lang="ar" dir="rtl" className="arabic mt-2 text-5xl leading-[1.6]">{a.arabic}</p>
                <p className="font-display text-lg font-semibold text-primary">{a.translit.trim()}</p>
              </div>
            ) : (
              <h3 className="text-center font-display text-xl font-semibold">{t("asma.qArabic", { meaning: meaningOf(a, lang) })}</h3>
            )}
            <div role="group" aria-label={t("asma.answerOptions")} className="mt-5 grid gap-2 sm:grid-cols-2">
              {q.options.map((n, oi) => {
                const o = asmaByNumber(n)!;
                const isAns = oi === q.answer, isPick = oi === pick;
                return (
                  <button key={n} type="button" disabled={answered} aria-pressed={isPick}
                    onClick={() => setPicks((p) => p.map((v, i) => (i === idx ? oi : v)))}
                    className={cx("min-h-14 rounded-xl border px-4 py-2 text-left transition-colors disabled:cursor-default",
                      !answered && "border-line hover:border-gold hover:bg-surface-2",
                      answered && isAns && "border-primary bg-primary-soft",
                      answered && isPick && !isAns && "border-danger bg-danger/10",
                      answered && !isAns && !isPick && "border-line opacity-60")}>
                    {q.dir === "ar2meaning" ? <span className="text-sm font-medium">{label(n)}</span> : (
                      <span className="flex items-center justify-between gap-3">
                        <span lang="ar" dir="rtl" className="arabic text-2xl leading-[1.6]">{o.arabic}</span>
                        <span className="text-sm text-muted">{o.translit.trim()}</span>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <div aria-live="polite">
              {answered && (
                <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-4 rounded-2xl bg-surface-2 p-4 text-sm">
                  <p className={cx("font-semibold", pick === q.answer ? "text-primary" : "text-danger")}>{pick === q.answer ? t("common.correct") : t("common.incorrect")}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted">{t("asma.explanation")} <Tag kind="sourced" /></div>
                  <p className="mt-1"><span lang="ar" className="arabic text-lg">{a.arabic}</span> · {a.translit.trim()} — <span lang="en">“{a.en}”</span>{lang === "ur-Latn" && <> · <span lang="ur-Latn">“{a.ur}”</span></>}</p>
                  <p className="mt-1 text-xs text-muted">{t("common.source")}: {ASMA_SOURCE.name}</p>
                </motion.div>
              )}
            </div>
          </Card>
        </motion.div>
      </AnimatePresence>
      {lang === "ur-Latn" && <DraftNote className="mt-3" />}
      <div className="mt-4 flex justify-end">
        <Button disabled={!answered} onClick={() => (last ? finish() : setIdx((i) => i + 1))}>{last ? t("asma.seeResult") : t("asma.nextQ")}</Button>
      </div>
    </div>
  );
}
