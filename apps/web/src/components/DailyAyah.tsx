"use client";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { QuranPassage } from "@/components/QuranPassage";
import { WISDOM } from "@/content/daily-wisdom";
import { LANGUAGES, useT } from "@/i18n";
import { updateSettings } from "@/client/settings";
import { cx } from "@/components/ui";

const AYAT = WISDOM.filter((w): w is Extract<(typeof WISDOM)[number], { kind: "quran" }> => w.kind === "quran");

/** One verse of the Quran for each day (same on every device), shown in verified Arabic with translation. */
export function DailyAyah({ now }: { now: Date }) {
  const { t, lang } = useT();
  const [shift, setShift] = useState(0);
  const day = Math.floor((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - Date.UTC(now.getFullYear(), 0, 0)) / 86_400_000);
  const a = AYAT[(((day + shift) % AYAT.length) + AYAT.length) % AYAT.length];
  return (
    <section aria-labelledby="ayah-h" className="relative overflow-hidden rounded-3xl border border-line bg-surface p-5 shadow-[var(--shadow)] sm:p-7">
      <div aria-hidden className="pointer-events-none absolute -end-4 -top-8 font-display text-[9rem] leading-none text-gold/15">❝</div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="ayah-h" className="font-display text-xl font-semibold">{t("occasions.wisdomTitle")}</h2>
        <span className="rounded-full bg-gold-soft px-3 py-1 text-xs font-semibold">{a.theme}</span>
      </div>
      <div className="min-h-32" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={a.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3 }} className="mt-4">
            <QuranPassage surah={a.surah} from={a.from} to={a.to} />
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <div role="group" aria-label={t("nav.language")} className="inline-flex rounded-xl border border-line p-0.5 text-sm">
          {LANGUAGES.map((l) => <button key={l.code} type="button" aria-pressed={lang === l.code} onClick={() => updateSettings({ language: l.code })} className={cx("min-h-11 rounded-[10px] px-3 font-medium", lang === l.code ? "bg-primary text-primary-ink" : "text-muted hover:text-ink")}>{l.native}</button>)}
        </div>
        <button type="button" onClick={() => setShift((n) => n + 1)} className="inline-flex min-h-11 items-center rounded-xl border border-line px-4 text-sm font-semibold hover:bg-surface-2">Another ayah ↻</button>
      </div>
    </section>
  );
}
