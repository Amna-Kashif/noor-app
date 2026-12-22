"use client";
import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { upsert } from "@/client/store";
import { DraftNote } from "@/components/LangSwitch";
import { Button, Card, Ring, cx } from "@/components/ui";
import { quizForDay } from "@/content/prophet-names";
import { pick, useT } from "@/i18n";

/** 10 questions for the day (date-seeded shuffle), with explanation + Quran source after each answer. */
export function ProphetQuiz({ today }: { today: string }) {
  const { t, lang } = useT();
  const reduce = useReducedMotion();
  const qs = useMemo(() => quizForDay(today, 10), [today]);
  const [i, setI] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const q = qs[i];
  const choose = (k: number) => { if (chosen !== null) return; setChosen(k); if (k === q.answer) setScore((s) => s + 1); };
  const next = () => {
    if (i + 1 < qs.length) { setI(i + 1); setChosen(null); return; }
    upsert("quizAttempts", { day: today, kind: "prophets", score, total: qs.length });
    setDone(true);
  };
  const restart = () => { setI(0); setChosen(null); setScore(0); setDone(false); };

  if (done) {
    return (
      <Card className="flex flex-col items-center gap-3 text-center" aria-live="polite">
        <h2 className="font-display text-xl font-semibold">{t("prophets.quizTitle")}</h2>
        <Ring value={score / qs.length} size={112} tone="gold" label={t("prophets.result", { s: score, n: qs.length })} />
        <p className="text-sm text-muted">{t("prophets.resultBody")}</p>
        <Button onClick={restart}>{t("prophets.retry")}</Button>
      </Card>
    );
  }

  const opts = pick(q.options, lang);
  const answered = chosen !== null;
  return (
    <section aria-labelledby="quiz-h" className="space-y-4">
      <div>
        <h2 id="quiz-h" className="font-display text-xl font-semibold">{t("prophets.quizTitle")}</h2>
        <p className="text-sm text-muted">{t("prophets.quizIntro")}</p>
      </div>
      <motion.div key={q.id} initial={reduce ? false : { opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: reduce ? 0 : 0.25 }}>
        <Card className="space-y-4">
          <p className="text-xs font-medium uppercase tracking-wide text-gold">{t("prophets.qOf", { i: i + 1, n: qs.length })}</p>
          <h3 className="font-display text-lg font-semibold leading-snug">{pick(q.q, lang)}</h3>
          <ul className="grid gap-2 sm:grid-cols-2">
            {opts.map((o, k) => {
              const right = answered && k === q.answer, wrong = answered && k === chosen && k !== q.answer;
              return (
                <li key={k}>
                  <button type="button" onClick={() => choose(k)} disabled={answered} aria-pressed={chosen === k}
                    className={cx("min-h-12 w-full rounded-xl border px-4 py-2 text-left text-sm font-medium transition-colors",
                      right ? "border-primary bg-primary-soft text-primary" : wrong ? "border-danger text-danger" : "border-line hover:border-gold",
                      answered && !right && !wrong && "opacity-60")}>
                    {o}{right && <span className="sr-only"> ✓</span>}
                  </button>
                </li>
              );
            })}
          </ul>
          {answered && (
            <div role="status" className="space-y-2 rounded-2xl border border-line bg-surface-2 p-4 text-sm">
              <p className={cx("font-semibold", chosen === q.answer ? "text-primary" : "text-danger")}>
                {chosen === q.answer ? t("prophets.correct") : t("prophets.wrong", { a: opts[q.answer] })}
              </p>
              <p className="leading-relaxed">{pick(q.explanation, lang)}</p>
              <p className="text-xs text-muted">{t("prophets.source", { s: q.source })}</p>
            </div>
          )}
          {answered && <Button className="w-full" onClick={next}>{i + 1 < qs.length ? t("prophets.next") : t("prophets.finish")}</Button>}
        </Card>
      </motion.div>
      <DraftNote />
    </section>
  );
}
