"use client";
import { useState } from "react";
import Link from "next/link";
import { useSettings } from "@/client/settings";
import { HABIT_PRESETS } from "@/content/habit-presets";
import { useT, type TKey } from "@/i18n";
import { Button, cx, inputCls } from "@/components/ui";
import { addPreset, clearLogs, goalTitle, setActive, setGrace, useGrace } from "./data";
import type { Grace, GoalRow } from "./model";

const GRACES: Grace[] = [0, 1, 2];

/** Collapsible preferences: missed-day handling, reset, pause all, honest reminder info, personal suggestions. */
export function GoalSettings({ goals }: { goals: GoalRow[] }) {
  const { t } = useT();
  const grace = useGrace();
  const { interests } = useSettings();
  const [resetId, setResetId] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetDone, setResetDone] = useState(false);
  const resetGoal = goals.find((g) => g.id === resetId);
  const anyActive = goals.some((g) => g.active);
  const personal = HABIT_PRESETS.filter((p) => p.interest && interests.includes(p.interest));
  const have = new Set(goals.map((g) => g.presetKey));
  const toAdd = personal.filter((p) => !have.has(p.key));

  return (
    <details className="group rounded-[var(--radius-card)] border border-line bg-surface shadow-[var(--shadow)]">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-2 px-5 font-display text-lg font-semibold">
        {t("goals.settings")}
        <span aria-hidden className="text-muted transition-transform group-open:rotate-180">⌄</span>
      </summary>
      <div className="space-y-6 border-t border-line px-5 py-5">
        <fieldset>
          <legend className="font-medium">{t("goals.grace")}</legend>
          <p className="mb-2 text-xs text-muted">{t("goals.graceHint")}</p>
          <div className="flex flex-wrap gap-2">
            {GRACES.map((g) => (
              <label key={g} className={cx("inline-flex min-h-11 cursor-pointer items-center rounded-xl border px-4 text-sm",
                grace === g ? "border-primary bg-primary-soft font-semibold text-primary" : "border-line hover:bg-surface-2")}>
                <input type="radio" name="goals-grace" className="sr-only" checked={grace === g} onChange={() => setGrace(g)} />
                {t(`goals.grace_${g}` as TKey)}
              </label>
            ))}
          </div>
        </fieldset>

        {goals.length > 0 && (
          <div>
            <p className="mb-2 font-medium">{t("goals.resetLogs")}</p>
            <div className="flex flex-wrap items-center gap-2">
              <select value={resetId} onChange={(e) => { setResetId(e.target.value); setConfirmReset(false); setResetDone(false); }} aria-label={t("goals.resetPick")} className={cx(inputCls, "w-auto min-w-48 flex-1")}>
                <option value="">{t("goals.resetPick")}</option>
                {goals.map((g) => <option key={g.id} value={g.id}>{goalTitle(t, g)}</option>)}
              </select>
              <Button variant="ghost" disabled={!resetGoal} onClick={() => setConfirmReset(true)}>{t("goals.resetBtn")}</Button>
            </div>
            {confirmReset && resetGoal && (
              <div role="alert" className="mt-2 flex flex-wrap items-center gap-2 rounded-xl border border-gold/50 bg-gold-soft/30 px-3 py-2 text-sm">
                <span className="flex-1">{t("goals.confirmReset", { title: goalTitle(t, resetGoal) })}</span>
                <Button variant="danger" className="!min-h-11" onClick={() => { clearLogs(resetGoal.id); setConfirmReset(false); setResetDone(true); }}>{t("goals.confirmYes")}</Button>
                <Button variant="ghost" className="!min-h-11" onClick={() => setConfirmReset(false)}>{t("goals.keep")}</Button>
              </div>
            )}
            <p aria-live="polite" className="mt-1 text-xs text-primary">{resetDone ? t("goals.resetDone") : ""}</p>
          </div>
        )}

        {goals.length > 0 && (
          <div>
            <Button variant="ghost" onClick={() => goals.forEach((g) => { if (g.active === anyActive) setActive(g.id, !anyActive); })}>
              {anyActive ? t("goals.pauseAll") : t("goals.resumeAll")}
            </Button>
          </div>
        )}

        <div>
          <p className="font-medium">{t("goals.reminders")}</p>
          <p className="mt-1 text-sm text-muted">{t("goals.remindersBody")}</p>
          <Link href="/settings" className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-primary hover:underline">{t("goals.notifSettings")} →</Link>
        </div>

        <div>
          <p className="font-medium">{t("goals.personal")}</p>
          {personal.length === 0 ? <p className="mt-1 text-sm text-muted">{t("goals.personalNone")}</p> : (
            <>
              <p className="mb-2 mt-1 text-sm text-muted">{t("goals.personalBody")}</p>
              {toAdd.length === 0 ? <p className="text-sm text-primary">{t("goals.allAdded")}</p> : (
                <ul className="flex flex-wrap gap-2">
                  {toAdd.map((p) => (
                    <li key={p.key}>
                      <button type="button" onClick={() => addPreset(t, p, goals)} className="min-h-11 rounded-full border border-gold/60 bg-gold-soft/30 px-4 text-sm hover:bg-gold-soft/60"
                        aria-label={t("goals.addPreset", { title: t(p.titleKey) })}>＋ {t(p.titleKey)}</button>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>
      </div>
    </details>
  );
}
