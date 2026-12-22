"use client";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { recordReview } from "@/client/learning";
import { DraftNote } from "@/components/LangSwitch";
import { Button, Card, cx } from "@/components/ui";
import { PROPHET_NAMES, daySeed, prophetName } from "@/content/prophet-names";
import { shuffle } from "@/lib/srs";
import { pick, useT } from "@/i18n";

type Mode = "clue" | "arabic";
interface Session { ids: string[]; i: number; known: number; flipped: boolean }

/** Spaced-repetition flashcards: story clue → name, or Arabic name → English. Answers go through recordReview. */
export function Flashcards({ due, today }: { due: string[]; today: string }) {
  const { t, lang } = useT();
  const reduce = useReducedMotion();
  const [mode, setMode] = useState<Mode>("clue");
  const [s, setS] = useState<Session | null>(null);

  const start = (which: "due" | "all") => {
    const ids = which === "due" ? due.filter((id) => prophetName(id)) : shuffle(PROPHET_NAMES, daySeed(today + mode)).map((p) => p.id);
    setS({ ids, i: 0, known: 0, flipped: false });
  };
  const answer = (knew: boolean) => {
    if (!s) return;
    recordReview("prophet", s.ids[s.i], knew);
    setS({ ...s, i: s.i + 1, known: s.known + (knew ? 1 : 0), flipped: false });
  };

  const modes: { id: Mode; label: string }[] = [{ id: "clue", label: t("prophets.modeClue") }, { id: "arabic", label: t("prophets.modeArabic") }];
  const p = s && s.i < s.ids.length ? prophetName(s.ids[s.i]) : undefined;

  return (
    <section aria-labelledby="mem-h" className="space-y-4">
      <div>
        <h2 id="mem-h" className="font-display text-xl font-semibold">{t("prophets.memTitle")}</h2>
        <p className="text-sm text-muted">{t("prophets.memIntro")}</p>
      </div>
      <div role="radiogroup" aria-label={t("prophets.modeLabel")} className="inline-flex flex-wrap rounded-2xl border border-line p-1">
        {modes.map((m) => (
          <button key={m.id} type="button" role="radio" aria-checked={mode === m.id} onClick={() => { setMode(m.id); setS(null); }}
            className={cx("min-h-11 rounded-xl px-4 text-sm font-medium", mode === m.id ? "bg-primary text-primary-ink" : "text-muted hover:text-ink")}>{m.label}</button>
        ))}
      </div>

      {!s && (
        <Card className="space-y-3">
          <p className="text-sm">{t("prophets.dueCount", { n: due.length })}</p>
          {due.length === 0 && <p className="text-sm text-muted">{t("prophets.noneDue")}</p>}
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => start("due")} disabled={due.length === 0}>{t("prophets.deckDue", { n: due.length })}</Button>
            <Button variant={due.length ? "ghost" : "primary"} onClick={() => start("all")}>{t("prophets.deckAll")}</Button>
          </div>
        </Card>
      )}

      {s && p && (
        <div className="space-y-3">
          <p className="text-sm text-muted" aria-live="polite">{t("prophets.cardOf", { i: s.i + 1, n: s.ids.length })}</p>
          <div className="h-1.5 overflow-hidden rounded-full bg-surface-2" aria-hidden>
            <div className="h-full rounded-full bg-gold transition-[width]" style={{ width: `${(s.i / s.ids.length) * 100}%` }} />
          </div>
          <AnimatePresence mode="wait">
            <motion.div key={`${p.id}-${s.flipped}`} initial={reduce ? false : { opacity: 0, rotateY: -12 }} animate={{ opacity: 1, rotateY: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, rotateY: 12 }} transition={{ duration: reduce ? 0 : 0.25 }}>
              <Card className="flex min-h-56 flex-col items-center justify-center gap-3 text-center">
                {!s.flipped ? (
                  mode === "clue" ? (
                    <>
                      <p className="text-xs font-medium uppercase tracking-wide text-gold">{t("prophets.clue")}</p>
                      <p className="font-display text-xl font-semibold">{pick(p.title, lang)}</p>
                      <p className="text-sm text-muted">{t("prophets.whoIs")}</p>
                    </>
                  ) : (
                    <>
                      <p lang="ar" dir="rtl" className="arabic text-6xl leading-tight text-gold">{p.arabic}</p>
                      <p className="text-sm text-muted">{t("prophets.whoIs")}</p>
                    </>
                  )
                ) : (
                  <>
                    <p className="font-display text-2xl font-semibold">{p.en}</p>
                    <p lang="ur-Latn" className="text-muted">{p.urLatn}</p>
                    <p lang="ar" dir="rtl" className="arabic text-4xl leading-tight text-gold">{p.arabic}</p>
                    <p className="max-w-md text-sm text-muted">{pick(p.title, lang)}</p>
                  </>
                )}
              </Card>
            </motion.div>
          </AnimatePresence>
          {!s.flipped ? (
            <Button className="w-full" onClick={() => setS({ ...s, flipped: true })}>{t("prophets.showAnswer")}</Button>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <Button variant="ghost" onClick={() => answer(false)}>{t("prophets.notYet")}</Button>
              <Button onClick={() => answer(true)}>{t("prophets.knew")}</Button>
            </div>
          )}
          <DraftNote />
        </div>
      )}

      {s && !p && (
        <Card className="space-y-3 text-center" aria-live="polite">
          <h3 className="font-display text-lg font-semibold">{t("prophets.deckDone")}</h3>
          <p className="text-sm text-muted">{t("prophets.deckDoneBody", { k: s.known, n: s.ids.length })}</p>
          <Button onClick={() => setS(null)}>{t("prophets.again")}</Button>
        </Card>
      )}
    </section>
  );
}
