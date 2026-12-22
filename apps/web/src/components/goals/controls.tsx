"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useT } from "@/i18n";
import { cx } from "@/components/ui";
import { setCount } from "./data";

/** Big tap target check (daily goals with target 1) or a −/+ stepper (everything else). */
export function GoalControl({ goalId, day, title, count, isCheck, met, onMet }: {
  goalId: string; day: string; title: string; count: number; isCheck: boolean; met: boolean; onMet?: () => void;
}) {
  const { t } = useT();
  const reduce = useReducedMotion();
  const change = (next: number, willMeet: boolean) => { setCount(goalId, day, next); if (willMeet && !met) onMet?.(); };

  if (isCheck) {
    const checked = count > 0;
    return (
      <button type="button" role="checkbox" aria-checked={checked} aria-label={title} onClick={() => change(checked ? 0 : 1, !checked)}
        className={cx("grid h-12 w-12 shrink-0 place-items-center rounded-full border-2 transition-colors",
          checked ? "border-primary bg-primary text-primary-ink" : "border-gold/60 bg-bg text-transparent hover:border-gold")}>
        <motion.svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden
          initial={false} animate={checked ? { scale: 1, opacity: 1 } : { scale: reduce ? 1 : 0.6, opacity: 0 }} transition={{ duration: reduce ? 0 : 0.25 }}>
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </motion.svg>
      </button>
    );
  }
  return (
    <div className="flex shrink-0 items-center gap-1" role="group" aria-label={title}>
      <button type="button" onClick={() => change(count - 1, false)} disabled={count <= 0} aria-label={t("goals.decrease", { title })}
        className="grid h-11 w-11 place-items-center rounded-full border border-line text-lg font-semibold hover:bg-surface-2 disabled:opacity-40">−</button>
      <span className="min-w-8 text-center font-display text-lg font-semibold tabular-nums" aria-live="polite" aria-label={t("goals.countLabel", { count })}>{count}</span>
      <button type="button" onClick={() => change(count + 1, true)} aria-label={t("goals.increase", { title })}
        className="grid h-11 w-11 place-items-center rounded-full bg-primary text-lg font-semibold text-primary-ink hover:brightness-110">+</button>
    </div>
  );
}

const DONE_KEYS = ["goals.done_0", "goals.done_1", "goals.done_2", "goals.done_3"] as const;

/** Gentle completion feedback: a short kind message that fades away. Reduced motion → no movement. */
export function useCheer() {
  const [msg, setMsg] = useState<{ id: number; text: string } | null>(null);
  const { t } = useT();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const n = useRef(0);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const cheer = useCallback((text?: string) => {
    n.current++;
    setMsg({ id: n.current, text: text ?? t(DONE_KEYS[n.current % DONE_KEYS.length]) });
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setMsg(null), 3200);
  }, [t]);
  return { msg, cheer };
}

export function Cheer({ msg }: { msg: { id: number; text: string } | null }) {
  const reduce = useReducedMotion();
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-40 flex justify-center px-4 sm:bottom-8">
      <AnimatePresence>
        {msg && (
          <motion.p key={msg.id} initial={{ opacity: 0, y: reduce ? 0 : 12, scale: reduce ? 1 : 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0.01 : 0.3 }}
            className="flex items-center gap-2 rounded-full border border-gold/50 bg-surface px-4 py-2.5 text-sm font-medium text-ink shadow-[var(--shadow)]">
            <span aria-hidden className="text-gold">✦</span>{msg.text}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
