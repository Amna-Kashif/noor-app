"use client";
import { useState } from "react";
import { useT, type TKey } from "@/i18n";
import { Button, Field, cx, inputCls } from "@/components/ui";
import type { Frequency } from "@/lib/habits";
import { goalTitle, saveGoal } from "./data";
import { validateDraft, type DraftErrors, type GoalDraft, type GoalRow } from "./model";

const FREQS: Frequency[] = ["daily", "weekly", "monthly"];

/** Create a custom goal, or edit any goal (preset goals keep their live-translated title). */
export function GoalForm({ goal, goals, onDone }: { goal?: GoalRow; goals: GoalRow[]; onDone: () => void }) {
  const { t } = useT();
  const isPreset = !!goal?.presetKey;
  const [d, setD] = useState<GoalDraft>({
    title: goal ? goalTitle(t, goal) : "", frequency: goal?.frequency ?? "daily", target: String(goal?.target ?? 1),
    unit: goal?.unit ?? "times", reminderTime: goal?.reminderTime ?? "",
  });
  const [errs, setErrs] = useState<DraftErrors>({});
  const err = (k: keyof DraftErrors) => (errs[k] ? t(`goals.err_${errs[k]}` as TKey) : undefined);
  const set = <K extends keyof GoalDraft>(k: K, v: GoalDraft[K]) => setD((p) => ({ ...p, [k]: v }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const v = validateDraft(d, !isPreset);
    setErrs(v);
    if (Object.keys(v).length) return;
    saveGoal({
      ...(isPreset ? {} : { title: d.title.trim() }),
      frequency: d.frequency, target: Number(d.target), unit: d.unit.trim(), reminderTime: d.reminderTime || null,
    }, goals, goal?.id);
    onDone();
  }

  const id = goal?.id ?? "new";
  return (
    <form onSubmit={submit} noValidate className="grid gap-3 sm:grid-cols-2">
      <div className="sm:col-span-2">
        {isPreset ? (
          <div className="text-sm"><p className="font-medium">{d.title}</p><p className="text-xs text-muted">{t("goals.presetTitleLocked")}</p></div>
        ) : (
          <Field label={t("goals.fTitle")} error={err("title")}>
            <input value={d.title} onChange={(e) => set("title", e.target.value)} placeholder={t("goals.fTitlePh")} maxLength={160} className={inputCls} aria-invalid={!!errs.title} autoFocus={!goal} />
          </Field>
        )}
      </div>
      <fieldset className="sm:col-span-2">
        <legend className="mb-1.5 text-sm font-medium">{t("goals.fFrequency")}</legend>
        <div className="flex flex-wrap gap-2">
          {FREQS.map((f) => (
            <label key={f} className={cx("inline-flex min-h-11 cursor-pointer items-center rounded-xl border px-4 text-sm",
              d.frequency === f ? "border-primary bg-primary-soft font-semibold text-primary" : "border-line hover:bg-surface-2")}>
              <input type="radio" name={`freq-${id}`} value={f} checked={d.frequency === f} onChange={() => set("frequency", f)} className="sr-only" />
              {t(`goals.freq_${f}` as TKey)}
            </label>
          ))}
        </div>
      </fieldset>
      <Field label={t("goals.fTarget")} hint={t("goals.fTargetHint")} error={err("target")}>
        <input type="number" inputMode="numeric" min={1} max={10000} step={1} value={d.target} onChange={(e) => set("target", e.target.value)} className={inputCls} aria-invalid={!!errs.target} />
      </Field>
      <Field label={t("goals.fUnit")} error={err("unit")}>
        <input value={d.unit} onChange={(e) => set("unit", e.target.value)} placeholder={t("goals.fUnitPh")} maxLength={32} className={inputCls} aria-invalid={!!errs.unit} />
      </Field>
      <Field label={t("goals.fReminder")} hint={t("goals.fReminderHint")} error={err("reminderTime")}>
        <input type="time" value={d.reminderTime} onChange={(e) => set("reminderTime", e.target.value)} className={inputCls} aria-invalid={!!errs.reminderTime} />
      </Field>
      <div className="flex items-end gap-2 sm:justify-end">
        <Button type="button" variant="ghost" onClick={onDone}>{t("goals.cancel")}</Button>
        <Button type="submit">{goal ? t("goals.saveGoal") : t("goals.createGoal")}</Button>
      </div>
    </form>
  );
}
