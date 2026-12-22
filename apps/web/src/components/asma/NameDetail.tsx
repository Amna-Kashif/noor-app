"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { setLearned } from "@/client/learning";
import { DraftNote } from "@/components/LangSwitch";
import { Button, cx } from "@/components/ui";
import { useT } from "@/i18n";
import { ASMA_SOURCE, type AsmaName } from "@/content/asma";
import { FavButton, ShareButton, Tag, promptKey } from "./shared";

/** Everything shown for one name: sourced meaning, honest "about" note, editorial reflection, actions. */
export function NameBody({ a, isFav, learned, headingId }: { a: AsmaName; isFav: boolean; learned: boolean; headingId?: string }) {
  const { t, lang } = useT();
  const [open, setOpen] = useState(false);
  const aboutId = `asma-about-${a.n}`;
  return (
    <div>
      <div className="flex items-start justify-between gap-3">
        <span className="grid h-10 min-w-10 place-items-center rounded-full border border-gold/60 px-2 text-sm font-semibold tabular-nums text-gold" aria-label={t("asma.nameNumber", { n: a.n })}>{a.n}</span>
        <FavButton a={a} isFav={isFav} />
      </div>
      <p lang="ar" dir="rtl" className="arabic mt-2 text-center text-5xl leading-[1.6] text-ink sm:text-6xl">{a.arabic}</p>
      <h2 id={headingId} className="mt-1 text-center font-display text-2xl font-semibold text-primary">{a.translit.trim()}</h2>

      <div className="mt-4 space-y-3 rounded-2xl bg-surface-2 p-4">
        <div>
          <div className="mb-1 flex flex-wrap items-center gap-2 text-xs text-muted">{t("asma.meaningEn")} <Tag kind="sourced" /></div>
          <p lang="en" className="text-lg font-medium">{a.en}</p>
        </div>
        {lang === "ur-Latn" && (
          <div>
            <p className="mb-1 text-xs text-muted">{t("asma.meaningUr")}</p>
            <p lang="ur-Latn" className="text-lg">{a.ur}</p>
            <DraftNote className="mt-2" />
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-start gap-2">
        <Button variant={learned ? "soft" : "primary"} aria-pressed={learned} onClick={() => { if (!learned) setLearned("name", String(a.n), true); }}>
          {learned ? t("common.markedLearned") : t("common.markLearned")}
        </Button>
        <ShareButton a={a} />
      </div>
      {learned && <button type="button" onClick={() => setLearned("name", String(a.n), false)} className="mt-1 min-h-11 text-xs text-muted underline-offset-2 hover:underline">{t("asma.unmarkLearned")}</button>}

      <div className="mt-4 rounded-2xl border border-line">
        <button type="button" aria-expanded={open} aria-controls={aboutId} onClick={() => setOpen((o) => !o)}
          className="flex min-h-11 w-full items-center justify-between gap-2 px-4 text-left text-sm font-semibold">
          {t("asma.about")}<span aria-hidden className={cx("transition-transform", open && "rotate-180")}>⌄</span>
        </button>
        <AnimatePresence initial={false}>
          {open && (
            <motion.div id={aboutId} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <div className="space-y-2 px-4 pb-4 text-sm">
                <p><span className="text-muted">{t("asma.aboutMeaning")}:</span> <span lang="en" className="font-medium">{a.en}</span></p>
                <p className="text-muted">{t("common.source")}: <a href={ASMA_SOURCE.url} target="_blank" rel="noopener noreferrer" className="text-primary underline-offset-2 hover:underline">{ASMA_SOURCE.name}</a></p>
                <p role="note" className="rounded-xl bg-surface-2 px-3 py-2 text-muted">{t("asma.aboutNoScholarly")}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-4 rounded-2xl border border-dashed border-gold/60 p-4">
        <div className="mb-1 flex flex-wrap items-center gap-2"><span className="text-sm font-semibold">{t("common.reflect")}</span><Tag kind="editorial" /></div>
        <p className="text-sm leading-relaxed">{t(promptKey(a.n), { meaning: lang === "ur-Latn" ? a.ur : a.en })}</p>
      </div>
    </div>
  );
}

/** Modal sheet for one name. Escape or the backdrop closes it; focus moves in and back out. */
export function NameDetail({ a, isFav, learned, onClose }: { a: AsmaName | null; isFav: boolean; learned: boolean; onClose: () => void }) {
  const { t } = useT();
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!a) return;
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("keydown", onKey); prev?.focus?.(); };
  }, [a, onClose]);
  return (
    <AnimatePresence>
      {a && (
        <motion.div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div role="dialog" aria-modal="true" aria-labelledby={`asma-dlg-${a.n}`} onClick={(e) => e.stopPropagation()}
            initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-[var(--radius-card)] border border-line bg-surface p-5 shadow-[var(--shadow)] sm:rounded-[var(--radius-card)]">
            <div className="mb-1 flex justify-end">
              <button ref={closeRef} type="button" onClick={onClose} className="min-h-11 rounded-xl px-3 text-sm text-muted hover:bg-surface-2">{t("common.close")} ✕</button>
            </div>
            <NameBody a={a} isFav={isFav} learned={learned} headingId={`asma-dlg-${a.n}`} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
