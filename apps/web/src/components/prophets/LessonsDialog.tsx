"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { DraftNote } from "@/components/LangSwitch";
import { cx } from "@/components/ui";
import { refLabel, type ProphetName } from "@/content/prophet-names";
import { pick, useT } from "@/i18n";
import { FavButton, NameForms } from "./ProphetCard";

/** Per-prophet lessons: the morals already written for the app's story, with its Quran references. */
export function LessonsDialog({ p, fav, learned, onFav, onLearned, onClose }: {
  p: ProphetName | null; fav: boolean; learned: boolean; onFav: () => void; onLearned: (v: boolean) => void; onClose: () => void;
}) {
  const { t, lang } = useT();
  const reduce = useReducedMotion();
  const closeRef = useRef<HTMLButtonElement>(null);
  const opener = useRef<Element | null>(null);
  const open = p !== null;

  useEffect(() => {
    if (!open) return;
    opener.current = document.activeElement;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      if (opener.current instanceof HTMLElement) opener.current.focus();
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {p && (
        <motion.div key="lessons" className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 0.2 }}>
          <button type="button" aria-label={t("prophets.close")} tabIndex={-1} onClick={onClose} className="absolute inset-0 bg-black/45" />
          <motion.div role="dialog" aria-modal="true" aria-labelledby="lessons-h"
            initial={reduce ? false : { y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={reduce ? { opacity: 0 } : { y: 40, opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-t-3xl border border-line bg-surface p-5 shadow-[var(--shadow)] sm:rounded-3xl sm:p-6">
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="text-xs font-medium uppercase tracking-wide text-primary">{t("prophets.order", { n: p.order })}</span>
              <div className="flex items-center gap-1">
                <FavButton on={fav} name={p.en} onToggle={onFav} />
                <button ref={closeRef} type="button" onClick={onClose} className="min-h-11 rounded-xl px-3 text-sm font-semibold text-muted hover:bg-surface-2 hover:text-ink">{t("prophets.close")}</button>
              </div>
            </div>
            <NameForms p={p} large />
            <p className="mt-3 font-medium text-primary">{pick(p.title, lang)}</p>
            <p className="mt-1 text-sm leading-relaxed text-muted">{pick(p.hook, lang)}</p>

            <h2 id="lessons-h" className="font-display mt-5 text-lg font-semibold">{t("prophets.lessonsTitle", { name: p.en })}</h2>
            <ul className="mt-2 list-disc space-y-2 pl-5 text-sm leading-relaxed">
              {pick(p.lessons, lang).map((m, i) => <li key={i}>{m}</li>)}
            </ul>
            <p className="mt-3 text-xs leading-relaxed text-muted">{t("prophets.lessonsSource", { name: p.en })}</p>
            <DraftNote className="mt-3" />

            <h3 className="font-display mt-5 font-semibold">{t("prophets.refs")}</h3>
            <ul className="mt-2 space-y-2">
              {p.refs.map((r) => (
                <li key={refLabel(r)} className="flex items-center justify-between gap-3 rounded-2xl border border-line p-3 text-sm">
                  <span>{pick(r.note, lang)}<span className="block text-xs tabular-nums text-muted">{refLabel(r)}</span></span>
                  <Link href={`/quran/${r.surah}#a${r.from}`} className="inline-flex min-h-11 shrink-0 items-center rounded-lg px-3 font-medium text-primary hover:bg-surface-2">{t("prophets.open")}</Link>
                </li>
              ))}
            </ul>
            <p className="mt-4 rounded-xl border border-line bg-surface-2 p-3 text-xs text-muted">{t("prophets.meaningNote")}</p>

            <div className="mt-5 grid gap-2 sm:grid-cols-2">
              <Link href={`/stories/${p.storyId}`} className="inline-flex min-h-11 items-center justify-center rounded-xl border border-line px-4 text-sm font-semibold hover:bg-surface-2">{t("prophets.readStory")}</Link>
              <button type="button" onClick={() => onLearned(!learned)} aria-pressed={learned}
                className={cx("min-h-11 rounded-xl px-4 text-sm font-semibold", learned ? "border border-primary/40 text-primary" : "bg-primary text-primary-ink hover:brightness-110")}>
                {learned ? t("prophets.learned") : t("prophets.markLearned")}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
