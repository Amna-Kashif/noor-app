"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { QuranPassage } from "@/components/QuranPassage";
import { Card, cx } from "@/components/ui";
import { WISDOM, wisdomForDay } from "@/content/daily-wisdom";
import { updateSettings } from "@/client/settings";
import { LANGUAGES, useT } from "@/i18n";

/** A different hadith or Quran reference each day (the same on every device), with a button to browse more. */
export function DailyWisdom({ now }: { now: Date }) {
  const { t, lang } = useT();
  const [shift, setShift] = useState(0);
  const [copied, setCopied] = useState(false);
  const w = wisdomForDay(now, shift);
  const copy = async () => {
    if (w.kind !== "hadith") return;
    try { await navigator.clipboard.writeText(`“${lang === "en" ? w.en : w.ur}” — ${w.ref}`); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* clipboard blocked */ }
  };
  return (
    <Card aria-labelledby="wisdom-h" className="relative overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute -end-6 -top-6 text-8xl text-gold/15">❝</div>
      <div className="flex items-center justify-between gap-2">
        <h2 id="wisdom-h" className="font-display text-lg font-semibold">{t("occasions.wisdomTitle")}</h2>
        <span className="rounded-full bg-gold-soft px-2 py-0.5 text-[11px] font-semibold">{w.theme} · {w.kind === "quran" ? t("occasions.wisdomQuran") : t("occasions.wisdomHadith")}</span>
      </div>
      <div className="min-h-32" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={w.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }} className="mt-3">
            {w.kind === "hadith" ? (
              <>
                <blockquote className="font-display text-xl leading-snug sm:text-2xl">“{lang === "en" ? w.en : w.ur}”</blockquote>
                <p className="mt-2 text-xs text-muted">{w.ref}</p>
              </>
            ) : <QuranPassage surah={w.surah} from={w.from} to={w.to} />}
          </motion.div>
        </AnimatePresence>
      </div>
      <p className="mt-2 text-[11px] text-muted">{t("occasions.wisdomNote")}</p>
      {lang !== "en" && w.kind === "hadith" && <p role="note" className="mt-1 text-[11px] text-muted">{t("common.draftRomanUrdu")}</p>}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <div role="group" aria-label={t("nav.language")} className="inline-flex rounded-xl border border-line p-0.5 text-sm">
          {LANGUAGES.map((l) => <button key={l.code} type="button" aria-pressed={lang === l.code} onClick={() => updateSettings({ language: l.code })} className={cx("min-h-11 rounded-[10px] px-3 font-medium", lang === l.code ? "bg-primary text-primary-ink" : "text-muted hover:text-ink")}>{l.native}</button>)}
        </div>
        <button type="button" onClick={() => setShift((n) => (n + 1) % WISDOM.length)} className="inline-flex min-h-11 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-ink hover:brightness-110">↻ {t("occasions.wisdomNext")}</button>
        {w.kind === "hadith" && <button type="button" onClick={copy} className={cx("inline-flex min-h-11 items-center rounded-xl border border-line px-4 text-sm font-semibold hover:bg-surface-2")}>{copied ? t("occasions.wisdomCopied") : t("occasions.wisdomCopy")}</button>}
      </div>
    </Card>
  );
}
