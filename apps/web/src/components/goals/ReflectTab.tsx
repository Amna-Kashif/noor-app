"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useT, type TKey } from "@/i18n";
import { DraftNote } from "@/components/LangSwitch";
import { Button, Card, cx, inputCls } from "@/components/ui";
import { addJournal, deleteJournal, useJournal } from "./data";
import { JOURNAL_KINDS, promptIndex, type JournalKind } from "./model";

const PROMPTS_PER_KIND = 4;

export function ReflectTab({ today }: { today: string }) {
  const { t, lang } = useT();
  const loc = lang === "en" ? undefined : "en-PK";
  const entries = useJournal();
  const [kind, setKind] = useState<JournalKind>("gratitude");
  const [body, setBody] = useState("");
  const [status, setStatus] = useState<"" | "saved" | "empty" | "long">("");
  const [filter, setFilter] = useState<JournalKind | "all">("all");
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const prompt = t(`goals.prompt_${kind}_${promptIndex(today, PROMPTS_PER_KIND)}` as TKey);
  const shown = entries.filter((e) => filter === "all" || e.kind === filter);

  function save(e: React.FormEvent) {
    e.preventDefault();
    const v = body.trim();
    if (!v) { setStatus("empty"); return; }
    if (v.length > 10_000) { setStatus("long"); return; }
    addJournal(today, kind, v);
    setBody(""); setStatus("saved");
  }

  const pill = (active: boolean) => cx("min-h-10 rounded-full px-4 text-sm", active ? "bg-primary text-primary-ink" : "text-muted hover:text-ink");

  return (
    <div className="space-y-5">
      <Card>
        <form onSubmit={save} noValidate className="space-y-3">
          <div role="radiogroup" aria-label={t("goals.kindLabel")} className="inline-flex flex-wrap rounded-full border border-line p-0.5">
            {JOURNAL_KINDS.map((k) => (
              <button key={k} type="button" role="radio" aria-checked={kind === k} onClick={() => { setKind(k); setStatus(""); }} className={pill(kind === k)}>
                {t(`goals.kind_${k}` as TKey)}
              </button>
            ))}
          </div>
          <div className="rounded-xl bg-gold-soft/40 px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-gold">{t("goals.todaysPrompt")}</p>
            <p className="font-display text-base">{prompt}</p>
            <DraftNote className="mt-2" />
          </div>
          <label className="block">
            <span className="sr-only">{t(`goals.kind_${kind}` as TKey)}</span>
            <textarea value={body} onChange={(e) => { setBody(e.target.value); if (status) setStatus(""); }} rows={5} maxLength={10_000}
              placeholder={t("goals.reflectPh")} className={cx(inputCls, "py-3")} aria-invalid={status === "empty" || status === "long"} />
          </label>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-muted">{t("goals.reflectPrivacy")}</p>
            <Button type="submit">{t("goals.saveEntry")}</Button>
          </div>
          <p aria-live="polite" className={cx("text-sm", status === "saved" ? "text-primary" : "text-muted")}>
            {status === "saved" ? t("goals.entrySaved") : status === "empty" ? t("goals.entryEmpty") : status === "long" ? t("goals.entryTooLong") : ""}
          </p>
        </form>
      </Card>

      <Card>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-semibold">{t("goals.previous")}</h2>
          <div role="group" aria-label={t("goals.previous")} className="inline-flex flex-wrap rounded-full border border-line p-0.5">
            {(["all", ...JOURNAL_KINDS] as const).map((k) => (
              <button key={k} type="button" aria-pressed={filter === k} onClick={() => setFilter(k)} className={pill(filter === k)}>
                {k === "all" ? t("goals.filterAll") : t(`goals.kind_${k}` as TKey)}
              </button>
            ))}
          </div>
        </div>
        {shown.length === 0 ? <p className="py-6 text-center text-sm text-muted">{t("goals.noEntries")}</p> : (
          <ul className="space-y-3">
            <AnimatePresence initial={false}>
              {shown.map((e) => (
                <motion.li key={e.id} layout="position" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, height: 0 }} className="rounded-xl border border-line p-3">
                  <div className="mb-1 flex items-center justify-between gap-2 text-xs text-muted">
                    <span><span className="font-semibold text-gold">{t(`goals.kind_${e.kind}` as TKey)}</span> · {new Date(e.day + "T12:00:00").toLocaleDateString(loc, { day: "numeric", month: "short", year: "numeric" })}</span>
                    {confirmId === e.id ? (
                      <span className="flex items-center gap-1" role="alert">
                        <span>{t("goals.confirmDeleteEntry")}</span>
                        <button type="button" className="min-h-11 rounded-lg px-2 font-semibold text-danger hover:bg-surface-2" onClick={() => { deleteJournal(e.id); setConfirmId(null); }}>{t("goals.confirmYes")}</button>
                        <button type="button" className="min-h-11 rounded-lg px-2 hover:bg-surface-2" onClick={() => setConfirmId(null)}>{t("goals.keep")}</button>
                      </span>
                    ) : (
                      <button type="button" className="min-h-11 rounded-lg px-2 hover:bg-surface-2 hover:text-ink" onClick={() => setConfirmId(e.id)} aria-label={t("goals.deleteEntry")}>{t("goals.delete")}</button>
                    )}
                  </div>
                  <p className="whitespace-pre-wrap text-sm leading-relaxed">{e.body}</p>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </Card>
    </div>
  );
}
