"use client";
import { useMemo, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { dayKey } from "@/client/hooks";
import { setLearned } from "@/client/learning";
import { upsert, useRows } from "@/client/store";
import { formatRef, hashString, passageKey } from "@/client/tafseer-passages";
import type { QuizQ } from "@/content/quiz-types";
import { DraftNote } from "@/components/LangSwitch";
import { Button, cx } from "@/components/ui";
import { pick, useT, type Localized } from "@/i18n";
import { CheckIcon } from "./parts";

/** Clearly separated box for Noor's editorial learning summary — never presented as tafseer. */
export function EditorialBox({ children, draft }: { children: ReactNode; draft: boolean }) {
  const { t } = useT();
  return (
    <div className="rounded-2xl border border-dashed border-gold/60 bg-gold-soft/25 p-4">
      <p className="mb-3 flex items-start gap-2 text-xs font-medium text-muted">
        <span aria-hidden className="mt-0.5 inline-block h-2 w-2 shrink-0 rounded-full bg-gold" />
        {t("common.editorial")}
      </p>
      {children}
      {draft && <DraftNote className="mt-3" />}
    </div>
  );
}

/** True when the active language has its own (draft) text for this field, i.e. it isn't the English fallback. */
export const hasOwnText = <T,>(v: Localized<T>, lang: string) => lang !== "en" && (v as Record<string, T | undefined>)[lang] !== undefined;

export function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2.5">
      {items.map((x, i) => (
        <li key={i} className="flex gap-3 leading-7">
          <span aria-hidden className="mt-2.5 h-1.5 w-1.5 shrink-0 rotate-45 bg-gold" />
          <span>{x}</span>
        </li>
      ))}
    </ul>
  );
}

/* ───────── reflection → journalEntries ───────── */

type JournalRow = { id: string; day: string; kind: string; body: string; updatedAt?: string };

export function ReflectionBox({ surah, from, to, prompt, draft }: { surah: number; from: number; to: number; prompt: string | null; draft: boolean }) {
  const { t } = useT();
  const head = `Quran ${formatRef(surah, from, to)} · Tafseer reflection`;
  const rows = useRows<JournalRow>("journalEntries");
  const existing = useMemo(() => rows.filter((r) => r.kind === "reflection" && typeof r.body === "string" && r.body.startsWith(head))
    .sort((a, b) => (b.updatedAt ?? b.day).localeCompare(a.updatedAt ?? a.day))[0], [rows, head]);
  const [text, setText] = useState(() => existing ? existing.body.slice(head.length).replace(/^\s+/, "") : "");
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [rowId, setRowId] = useState<string | undefined>(existing?.id);
  const save = () => {
    const body = text.trim();
    if (!body) return;
    const row = upsert("journalEntries", { day: existing?.day ?? dayKey(new Date()), kind: "reflection", body: `${head}\n\n${body}` }, rowId ?? existing?.id);
    setRowId(row.id);
    setSavedAt(body);
  };
  const dirty = savedAt !== text.trim();
  return (
    <div className="space-y-4">
      {prompt ? (
        <EditorialBox draft={draft}><p className="font-display text-lg leading-relaxed">{prompt}</p></EditorialBox>
      ) : (
        <p className="font-display text-lg leading-relaxed">{t("tafseer.reflectGeneric")}</p>
      )}
      <label className="block text-sm">
        <span className="mb-1.5 block font-medium">{t("tafseer.reflectLabel")}</span>
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={4} placeholder={t("tafseer.reflectPlaceholder")}
          className="w-full rounded-xl border border-line bg-bg p-3 leading-relaxed text-ink placeholder:text-muted/70 focus:border-gold" />
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={save} disabled={!text.trim() || !dirty}>{existing || rowId ? t("tafseer.reflectUpdate") : t("tafseer.reflectSave")}</Button>
        <span role="status" aria-live="polite" className="text-sm text-ok">{!dirty && savedAt ? t("tafseer.reflectSaved") : ""}</span>
      </div>
    </div>
  );
}

/* ───────── optional quiz → quizAttempts ───────── */

export function QuizCard({ q }: { q: QuizQ }) {
  const { t, lang } = useT();
  const [sel, setSel] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [recorded, setRecorded] = useState(false);
  const options = pick(q.options, lang);
  const ok = sel === q.answer;
  const check = () => {
    if (sel == null) return;
    setChecked(true);
    if (!recorded) { setRecorded(true); upsert("quizAttempts", { day: dayKey(new Date()), kind: "tafseer", score: ok ? 1 : 0, total: 1 }); }
  };
  return (
    <EditorialBox draft={hasOwnText(q.q, lang)}>
      <fieldset>
        <legend className="mb-3 font-medium leading-relaxed">{pick(q.q, lang)}</legend>
        <div className="grid gap-2">
          {options.map((o, i) => (
            <label key={i} className={cx("flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border px-3 py-2 text-sm",
              checked && i === q.answer ? "border-ok bg-ok/10" : checked && i === sel ? "border-danger bg-danger/10" : sel === i ? "border-gold bg-surface-2" : "border-line hover:bg-surface-2")}>
              <input type="radio" name={`quiz-${q.id}`} className="h-4 w-4 accent-[var(--primary)]" checked={sel === i} disabled={checked} onChange={() => setSel(i)} />
              <span>{o}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        {!checked ? <Button onClick={check} disabled={sel == null}>{t("tafseer.quizCheck")}</Button>
          : <Button variant="ghost" onClick={() => { setChecked(false); setSel(null); }}>{t("tafseer.quizAgain")}</Button>}
      </div>
      <div aria-live="polite">
        {checked && (
          <div className="mt-3 rounded-xl bg-surface p-3 text-sm">
            <p className={cx("font-semibold", ok ? "text-ok" : "text-danger")}>{ok ? t("common.correct") : t("common.incorrect")}</p>
            <p className="mt-1 leading-relaxed">{pick(q.explanation, lang)}</p>
            <p className="mt-2 text-xs text-muted">{t("tafseer.quizSource", { source: q.source })}</p>
            {recorded && <p className="mt-1 text-xs text-muted">{t("tafseer.quizRecorded")}</p>}
          </div>
        )}
      </div>
    </EditorialBox>
  );
}

/* ───────── mark as learned ───────── */

export function LearnedPanel({ surah, from, to, learned }: { surah: number; from: number; to: number; learned: boolean }) {
  const { t } = useT();
  const reduce = useReducedMotion();
  const key = passageKey(surah, from, to);
  const [justNow, setJustNow] = useState(false);
  const msg = (["tafseer.encourage1", "tafseer.encourage2", "tafseer.encourage3"] as const)[hashString(key) % 3];
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        {!learned ? (
          <Button onClick={() => { setLearned("tafseer", key, true); setJustNow(true); }}><CheckIcon /> {t("tafseer.markLearned")}</Button>
        ) : (
          <>
            <motion.span initial={reduce || !justNow ? false : { scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 380, damping: 18 }}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-ok/15 px-4 text-sm font-semibold text-ok"><CheckIcon /> {t("tafseer.learnedYes")}</motion.span>
            <Button variant="ghost" onClick={() => { setLearned("tafseer", key, false); setJustNow(false); }}>{t("tafseer.unmark")}</Button>
          </>
        )}
      </div>
      <AnimatePresence>
        {learned && justNow && (
          <motion.p role="status" initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="rounded-xl bg-primary-soft px-4 py-3 text-sm text-primary">{t(msg)}</motion.p>
        )}
      </AnimatePresence>
      <p className="text-xs text-muted">{t("tafseer.learnedHint")}</p>
    </div>
  );
}
