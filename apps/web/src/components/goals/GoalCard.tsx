"use client";
import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useT, type TKey } from "@/i18n";
import { cx, inputCls } from "@/components/ui";
import { progress, streaks } from "@/lib/habits";
import { GoalControl } from "./controls";
import { deleteGoal, goalHref, goalTitle, setActive, setNote, unitLabel } from "./data";
import { logFor, type Grace, type GoalRow, type LogRow } from "./model";
import { GoalForm } from "./GoalForm";

const small = "inline-flex min-h-11 items-center justify-center rounded-lg px-3 text-xs font-medium text-muted hover:bg-surface-2 hover:text-ink disabled:opacity-40";

export function GoalCard({ goal, goals, logs, day, today, grace, managing, isFirst, isLast, onMove, onMet }: {
  goal: GoalRow; goals: GoalRow[]; logs: LogRow[]; day: string; today: string; grace: Grace; managing: boolean;
  isFirst: boolean; isLast: boolean; onMove: (dir: -1 | 1) => void; onMet: () => void;
}) {
  const { t } = useT();
  const [noteOpen, setNoteOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const title = goalTitle(t, goal);
  const log = logFor(logs, goal.id, day);
  const count = log?.count ?? 0;
  const p = progress(goal, logs, day);
  const s = streaks(goal, logs, today, grace);
  const href = goalHref(goal);
  const isCheck = goal.frequency === "daily" && goal.target === 1;
  const noteId = `note-${goal.id}`;

  if (editing) return <li className="rounded-2xl border border-gold/50 bg-surface p-4"><GoalForm goal={goal} goals={goals} onDone={() => setEditing(false)} /></li>;

  return (
    <motion.li layout="position" className={cx("rounded-2xl border bg-surface p-3 sm:p-4", p.met ? "border-primary/40" : "border-line")}>
      <div className="flex items-center gap-3">
        <GoalControl goalId={goal.id} day={day} title={title} count={count} isCheck={isCheck} met={p.met} onMet={() => { if (p.done + 1 >= goal.target) onMet(); }} />
        <div className="min-w-0 flex-1">
          <p className={cx("font-medium leading-snug", p.met && "text-primary")}>{title}</p>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
            {!isCheck && <span>{t("goals.progressOf", { done: p.done, target: goal.target, unit: unitLabel(t, goal.unit), period: t(`goals.per_${goal.frequency}` as TKey) })}</span>}
            {isCheck && goal.frequency !== "daily" && <span>{t(`goals.freq_${goal.frequency}` as TKey)}</span>}
            {s.current >= 2 && (
              <span className="rounded-full bg-gold-soft px-2 py-0.5 font-medium text-ink" title={t("goals.best", { n: s.best })}>
                {t(`goals.rhythm_${goal.frequency}` as TKey, { n: s.current })}
              </span>
            )}
            {goal.reminderTime && <span className="rounded-full border border-line px-2 py-0.5">⏰ {t("goals.reminderAt", { time: goal.reminderTime })}</span>}
          </div>
        </div>
        {href && !managing && (
          <Link href={href} className="inline-flex min-h-11 shrink-0 items-center rounded-lg px-2 text-xs font-semibold text-primary hover:bg-primary-soft" aria-label={t("goals.openSectionFor", { title })}>
            {t("goals.openSection")} <span aria-hidden className="ml-0.5">→</span>
          </Link>
        )}
      </div>
      {!isCheck && (
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-2" aria-hidden>
          <motion.div className={cx("h-full rounded-full", p.met ? "bg-primary" : "bg-gold")} initial={false} animate={{ width: `${p.pct * 100}%` }} transition={{ duration: 0.4 }} />
        </div>
      )}

      {managing ? (
        <div className="mt-2 flex flex-wrap items-center gap-1 border-t border-line pt-2">
          <button type="button" className={small} disabled={isFirst} onClick={() => onMove(-1)} aria-label={t("goals.moveUp", { title })}>↑</button>
          <button type="button" className={small} disabled={isLast} onClick={() => onMove(1)} aria-label={t("goals.moveDown", { title })}>↓</button>
          <button type="button" className={small} onClick={() => setEditing(true)} aria-label={t("goals.editGoal", { title })}>{t("goals.edit")}</button>
          <button type="button" className={small} onClick={() => setActive(goal.id, false)} aria-label={t("goals.pauseGoal", { title })}>{t("goals.pause")}</button>
          {confirming ? (
            <span className="flex flex-wrap items-center gap-1 text-xs" role="alert">
              <span className="px-1">{t("goals.confirmDelete")}</span>
              <button type="button" className={cx(small, "text-danger")} onClick={() => deleteGoal(goal.id)}>{t("goals.confirmYes")}</button>
              <button type="button" className={small} onClick={() => setConfirming(false)}>{t("goals.keep")}</button>
            </span>
          ) : (
            <button type="button" className={small} onClick={() => setConfirming(true)} aria-label={t("goals.deleteGoal", { title })}>{t("goals.delete")}</button>
          )}
        </div>
      ) : (
        <div className="mt-1">
          <button type="button" className={cx(small, "-ml-2")} aria-expanded={noteOpen} aria-controls={noteId} onClick={() => setNoteOpen((o) => !o)}>
            ✎ {t("goals.note")}{log?.note ? " •" : ""}
          </button>
          <AnimatePresence initial={false}>
            {noteOpen && (
              <motion.div id={noteId} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                <textarea key={`${goal.id}-${day}`} defaultValue={log?.note ?? ""} rows={2} maxLength={2000} aria-label={t("goals.noteFor", { title })}
                  placeholder={t("goals.notePlaceholder")} className={cx(inputCls, "mt-1 py-2")}
                  onBlur={(e) => { if (e.target.value.trim() !== (log?.note ?? "")) setNote(goal.id, day, e.target.value); }} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </motion.li>
  );
}
