"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { recordReview } from "@/client/learning";
import { DraftNote } from "@/components/LangSwitch";
import { Button, Card, Empty, Ring, cx } from "@/components/ui";
import { useT } from "@/i18n";
import type { AsmaName } from "@/content/asma";
import { Tag, meaningOf } from "./shared";

export type FlashDir = "ar2meaning" | "meaning2ar";

/** One flashcard session over `deck`. Every "knew it / didn't" answer reschedules the name with spaced repetition. */
export function Flashcards({ deck, dir, onRestart }: { deck: AsmaName[]; dir: FlashDir; onRestart: () => void }) {
  const { t, lang } = useT();
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(false);
  const [knew, setKnew] = useState(0);

  if (deck.length === 0) return <Empty title={t("asma.flashEmpty")} body={t("asma.flashEmptyBody")} />;
  if (i >= deck.length) {
    return (
      <Card className="flex flex-col items-center gap-3 text-center" role="status">
        <Ring value={knew / deck.length} label={`${knew}/${deck.length}`} tone="gold" />
        <h3 className="font-display text-xl font-semibold">{t("asma.flashDone")}</h3>
        <p className="max-w-sm text-sm text-muted">{t("asma.flashScore", { a: knew, b: deck.length })}</p>
        <Button onClick={() => { setI(0); setShown(false); setKnew(0); onRestart(); }}>{t("asma.again")}</Button>
      </Card>
    );
  }
  const a = deck[i];
  const answer = (correct: boolean) => {
    recordReview("name", String(a.n), correct);
    if (correct) setKnew((k) => k + 1);
    setShown(false);
    setI((x) => x + 1);
  };
  const arabicSide = (
    <div>
      <p lang="ar" dir="rtl" className="arabic text-5xl leading-[1.6] sm:text-6xl">{a.arabic}</p>
      <p className="mt-1 font-display text-xl font-semibold text-primary">{a.translit.trim()}</p>
    </div>
  );
  const meaningSide = (
    <div>
      <p lang={lang === "ur-Latn" ? "ur-Latn" : "en"} className="font-display text-2xl font-semibold">{meaningOf(a, lang)}</p>
      {lang === "ur-Latn" && <p lang="en" className="mt-1 text-sm text-muted">{a.en}</p>}
    </div>
  );

  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-sm text-muted">
        <span aria-live="polite">{t("asma.cardOf", { a: i + 1, b: deck.length })}</span>
        <div className="h-1.5 w-32 overflow-hidden rounded-full bg-line" aria-hidden><div className="h-full bg-gold transition-[width]" style={{ width: `${(i / deck.length) * 100}%` }} /></div>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={`${a.n}-${i}`} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.25 }}>
          <Card className="flex min-h-72 flex-col items-center justify-center gap-4 text-center">
            <p className="text-xs uppercase tracking-wide text-muted">{dir === "ar2meaning" ? t("asma.recallMeaning") : t("asma.recallArabic")}</p>
            {dir === "ar2meaning" ? arabicSide : meaningSide}
            <div aria-live="polite" className="w-full">
              {shown && (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="border-t border-line pt-4">
                  {dir === "ar2meaning" ? meaningSide : arabicSide}
                  <div className="mt-2"><Tag kind="sourced" /></div>
                </motion.div>
              )}
            </div>
          </Card>
        </motion.div>
      </AnimatePresence>
      {lang === "ur-Latn" && <DraftNote className="mt-3" />}
      <div className="mt-4 flex flex-wrap justify-center gap-3">
        {!shown ? (
          <Button onClick={() => setShown(true)} className="min-w-40">{t("asma.reveal")}</Button>
        ) : (
          <>
            <Button variant="ghost" onClick={() => answer(false)} className={cx("min-w-36")}>{t("asma.didnt")}</Button>
            <Button onClick={() => answer(true)} className="min-w-36">{t("asma.knewIt")}</Button>
          </>
        )}
      </div>
    </div>
  );
}
