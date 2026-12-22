"use client";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { rowsOf, upsert } from "@/client/store";
import { updateSettings, useSettings } from "@/client/settings";
import { HABIT_PRESETS, INTERESTS } from "@/content/habit-presets";
import { LANGUAGES, useT } from "@/i18n";
import type { TKey } from "@/i18n/types";
import { DraftNote } from "./LangSwitch";
import { Button, Crescent, cx } from "./ui";

const interestKey = (i: string) => ("onboarding.interest" + i[0].toUpperCase() + i.slice(1)) as TKey;
const STEPS = 4;

/** First-run welcome: language → interests → daily goals → done. Saved to the user's account; repeatable from Settings. */
export function Onboarding() {
  const s = useSettings();
  const { t, lang } = useT();
  // wait briefly so the server copy of the settings can arrive first (a returning user on a new device must not see this)
  const [ready, setReady] = useState(false);
  useEffect(() => { const id = setTimeout(() => setReady(true), 1200); return () => clearTimeout(id); }, []);
  const [step, setStep] = useState(0);
  const [interests, setInterests] = useState<string[]>([]);
  const [picked, setPicked] = useState<string[] | null>(null);

  const recommended = HABIT_PRESETS.filter((p) => p.recommended || (p.interest && interests.includes(p.interest))).map((p) => p.key);
  const goalKeys = picked ?? recommended;
  const open = ready && !s.onboarded;

  function finish() {
    const existing = new Set(rowsOf("habitGoals").map((g) => String(g.presetKey ?? "")));
    let pos = rowsOf("habitGoals").length;
    for (const k of goalKeys) {
      const p = HABIT_PRESETS.find((x) => x.key === k);
      if (!p || existing.has(p.key)) continue;
      upsert("habitGoals", { presetKey: p.key, title: t(p.titleKey), frequency: p.frequency, target: p.target, unit: p.unit, active: true, position: pos++ });
    }
    updateSettings({ onboarded: true, interests: interests.length ? interests : s.interests });
  }

  const titles: TKey[] = ["onboarding.stepLanguage", "onboarding.stepInterests", "onboarding.stepGoals", "onboarding.stepDone"];
  const hints: (TKey | null)[] = ["onboarding.languageHint", "onboarding.interestsHint", "onboarding.goalsHint", "onboarding.doneSub"];

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[60] grid place-items-end bg-black/50 p-0 sm:place-items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div role="dialog" aria-modal="true" aria-labelledby="ob-title"
            className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl border border-line bg-surface p-5 shadow-2xl sm:max-w-xl sm:rounded-3xl sm:p-7"
            initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }} transition={{ type: "spring", stiffness: 340, damping: 34 }}>
            {step === 0 && (
              <div className="mb-4 flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary text-[#f0cf7a]"><Crescent className="h-6 w-6" /></span>
                <div><p className="font-display text-xl font-semibold">{t("onboarding.welcome")}</p><p className="text-sm text-muted">{t("onboarding.welcomeSub")}</p></div>
              </div>
            )}
            <p className="mb-1 text-xs font-medium uppercase tracking-wider text-gold">{t("onboarding.stepOf", { a: step + 1, b: STEPS })}</p>
            <div className="mb-4 flex gap-1.5" aria-hidden>{Array.from({ length: STEPS }, (_, i) => <span key={i} className={cx("h-1.5 flex-1 rounded-full", i <= step ? "bg-primary" : "bg-line")} />)}</div>
            <h2 id="ob-title" className="font-display text-xl font-semibold">{t(titles[step])}</h2>
            {hints[step] && <p className="mb-4 mt-1 text-sm text-muted">{t(hints[step]!)}</p>}

            <div aria-live="polite">
              {step === 0 && (
                <div className="space-y-2">
                  {LANGUAGES.map((l) => (
                    <button key={l.code} type="button" aria-pressed={lang === l.code} onClick={() => updateSettings({ language: l.code })}
                      className={cx("flex min-h-14 w-full items-center justify-between rounded-2xl border px-4 text-left", lang === l.code ? "border-primary bg-primary-soft" : "border-line hover:bg-surface-2")}>
                      <span className="font-medium">{l.native}</span>{lang === l.code && <span className="text-primary" aria-hidden>✓</span>}
                    </button>
                  ))}
                  <DraftNote />
                </div>
              )}
              {step === 1 && (
                <div className="flex flex-wrap gap-2">
                  {INTERESTS.map((i) => { const on = interests.includes(i); return (
                    <button key={i} type="button" aria-pressed={on} onClick={() => { setPicked(null); setInterests(on ? interests.filter((x) => x !== i) : [...interests, i]); }}
                      className={cx("min-h-11 rounded-full border px-4 text-sm", on ? "border-primary bg-primary text-primary-ink" : "border-line hover:bg-surface-2")}>{on ? "✓ " : ""}{t(interestKey(i))}</button>); })}
                </div>
              )}
              {step === 2 && (
                <ul className="space-y-1.5">
                  {HABIT_PRESETS.map((p) => { const on = goalKeys.includes(p.key); return (
                    <li key={p.key}><label className={cx("flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border px-3 py-2 text-sm", on ? "border-primary bg-primary-soft" : "border-line")}>
                      <input type="checkbox" className="h-4 w-4 accent-[var(--primary)]" checked={on} onChange={() => setPicked(on ? goalKeys.filter((k) => k !== p.key) : [...goalKeys, p.key])} />{t(p.titleKey)}</label></li>); })}
                </ul>
              )}
              {step === 3 && lang !== "en" && <p className="rounded-2xl bg-primary-soft p-4 text-sm text-primary">{t("onboarding.reviewNote")}</p>}
            </div>

            <div className="mt-6 flex items-center justify-between gap-3">
              {step > 0 ? <Button variant="ghost" onClick={() => setStep(step - 1)}>{t("common.back")}</Button> : <Button variant="ghost" onClick={() => updateSettings({ onboarded: true })}>{t("common.skip")}</Button>}
              {step < STEPS - 1 ? <Button onClick={() => setStep(step + 1)}>{step === 0 ? t("onboarding.start") : t("common.next")}</Button> : <Button onClick={finish}>{t("onboarding.finish")}</Button>}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
