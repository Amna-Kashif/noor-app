"use client";
import { useState } from "react";
import { useSettings } from "@/client/settings";
import { HABIT_PRESETS } from "@/content/habit-presets";
import { useT, type TKey } from "@/i18n";
import { cx } from "@/components/ui";
import { addPreset } from "./data";
import { GoalForm } from "./GoalForm";
import type { GoalRow } from "./model";

/** Pick any of the built-in suggestions, or write a custom goal. */
export function AddGoalPanel({ goals, onClose }: { goals: GoalRow[]; onClose?: () => void }) {
  const { t } = useT();
  const { interests } = useSettings();
  const [mode, setMode] = useState<"suggestions" | "custom">("suggestions");
  const have = new Set(goals.map((g) => g.presetKey).filter(Boolean));
  // personal interests first, then recommended, then the rest (stable within groups)
  const rank = (p: (typeof HABIT_PRESETS)[number]) => (p.interest && interests.includes(p.interest) ? 0 : p.recommended ? 1 : 2);
  const list = HABIT_PRESETS.map((p, i) => ({ p, i })).sort((a, b) => rank(a.p) - rank(b.p) || a.i - b.i).map((x) => x.p);

  return (
    <div>
      <div role="group" aria-label={t("goals.addGoal")} className="mb-4 inline-flex rounded-full border border-line p-0.5 text-sm">
        {(["suggestions", "custom"] as const).map((m) => (
          <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)}
            className={cx("min-h-10 rounded-full px-4", mode === m ? "bg-primary text-primary-ink" : "text-muted hover:text-ink")}>{t(`goals.${m}` as TKey)}</button>
        ))}
      </div>
      {mode === "suggestions" ? (
        <ul className="grid gap-2 sm:grid-cols-2">
          {list.map((p) => {
            const added = have.has(p.key);
            const title = t(p.titleKey);
            const forYou = !!p.interest && interests.includes(p.interest);
            return (
              <li key={p.key} className={cx("flex items-center gap-3 rounded-xl border px-3 py-2", forYou ? "border-gold/60 bg-gold-soft/30" : "border-line")}>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{title}</p>
                  <p className="text-xs text-muted">
                    {t(`goals.freq_${p.frequency}` as TKey)}
                    {forYou && <span className="ml-2 font-semibold text-gold">· {t("goals.suggestedForYou")}</span>}
                    {!forYou && p.recommended && <span className="ml-2 text-primary">· {t("goals.recommended")}</span>}
                  </p>
                </div>
                <button type="button" disabled={added} onClick={() => addPreset(t, p, goals)} aria-label={added ? `${title}: ${t("goals.added")}` : t("goals.addPreset", { title })}
                  className={cx("min-h-11 shrink-0 rounded-xl px-3 text-sm font-semibold", added ? "text-muted" : "bg-primary-soft text-primary hover:brightness-95")}>
                  {added ? `✓ ${t("goals.added")}` : t("goals.add")}
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <GoalForm goals={goals} onDone={() => { setMode("suggestions"); onClose?.(); }} />
      )}
    </div>
  );
}
