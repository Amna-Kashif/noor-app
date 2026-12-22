"use client";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { dayKey, useMounted, useNow } from "@/client/hooks";
import { useSettings } from "@/client/settings";
import { LangSwitch } from "@/components/LangSwitch";
import { useT, type TKey } from "@/i18n";
import { PageHeader, Skeleton, cx } from "@/components/ui";
import { hijriOf } from "@/lib/hijri";
import { useGoals, useGrace, useLogs } from "./data";
import { GoalSettings } from "./GoalSettings";
import { ProgressTab } from "./ProgressTab";
import { ReflectTab } from "./ReflectTab";
import { TodayTab } from "./TodayTab";

const TABS = ["today", "progress", "reflect"] as const;
type Tab = (typeof TABS)[number];
const TAB_KEY: Record<Tab, TKey> = { today: "goals.tabToday", progress: "goals.tabProgress", reflect: "goals.tabReflect" };

export function GoalsApp() {
  const mounted = useMounted();
  const now = useNow(60_000);
  const { t, lang } = useT();
  const s = useSettings();
  const goals = useGoals();
  const logs = useLogs();
  const grace = useGrace();
  const reduce = useReducedMotion();
  const [tab, setTab] = useState<Tab>("today");

  if (!mounted || now.getTime() === 0) {
    return (
      <div className="space-y-4" aria-busy="true" aria-label={t("goals.loading")}>
        <Skeleton className="h-20" /><Skeleton className="h-12" /><Skeleton className="h-36" /><Skeleton className="h-20" /><Skeleton className="h-20" />
      </div>
    );
  }

  const today = dayKey(now);
  const hj = hijriOf(now, s.hijriAdjustment);
  const greg = now.toLocaleDateString(lang === "en" ? undefined : "en-PK", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  function onKey(e: React.KeyboardEvent, i: number) {
    const n = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!n) return;
    e.preventDefault();
    const next = TABS[(i + n + TABS.length) % TABS.length];
    setTab(next);
    document.getElementById(`goals-tab-${next}`)?.focus();
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title={t("goals.title")} subtitle={t("goals.subtitle")} action={<LangSwitch />} />
      <p className="-mt-4 mb-5 text-sm text-muted">
        <span>{greg}</span> <span aria-hidden>·</span> <span className="text-gold">{hj.day} {hj.monthName} {hj.year} {t("goals.hijriSuffix")}</span>
      </p>

      <div role="tablist" aria-label={t("goals.tabsLabel")} className="mb-5 grid grid-cols-3 gap-1 rounded-2xl border border-line bg-surface/90 p-1 backdrop-blur">
        {TABS.map((k, i) => (
          <button key={k} id={`goals-tab-${k}`} type="button" role="tab" aria-selected={tab === k} aria-controls={`goals-panel-${k}`} tabIndex={tab === k ? 0 : -1}
            onClick={() => setTab(k)} onKeyDown={(e) => onKey(e, i)}
            className={cx("relative min-h-11 rounded-xl text-sm font-semibold", tab === k ? "text-primary-ink" : "text-muted hover:text-ink")}>
            {tab === k && <motion.span layoutId="goals-tab-pill" className="absolute inset-0 rounded-xl bg-primary" transition={{ duration: reduce ? 0 : 0.25 }} aria-hidden />}
            <span className="relative">{t(TAB_KEY[k])}</span>
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={tab} id={`goals-panel-${tab}`} role="tabpanel" aria-labelledby={`goals-tab-${tab}`}
          initial={{ opacity: 0, y: reduce ? 0 : 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 0.2 }}>
          {tab === "today" && <TodayTab goals={goals} logs={logs} today={today} grace={grace} />}
          {tab === "progress" && <ProgressTab goals={goals} logs={logs} today={today} grace={grace} />}
          {tab === "reflect" && <ReflectTab today={today} />}
        </motion.div>
      </AnimatePresence>

      <div className="mt-8"><GoalSettings goals={goals} /></div>
    </div>
  );
}
