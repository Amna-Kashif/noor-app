"use client";
import { useState } from "react";
import { motion } from "motion/react";
import { useT, type TKey } from "@/i18n";
import { Card, Empty, cx } from "@/components/ui";
import { dayRing } from "@/lib/habits";
import { Cheer, useCheer } from "./controls";
import { goalTitle } from "./data";
import { GoalCard } from "./GoalCard";
import { dayRatio, lastWeeks, monthGrid, scopeSummary, shiftMonth, weekRatio, type Grace, type GoalRow, type LogRow } from "./model";

const asDate = (k: string) => new Date(k + "T12:00:00");
/** Ratio → background mixing primary into the neutral surface (never a "failure" colour). */
const heat = (r: number | null) => (r == null || r === 0 ? undefined : `color-mix(in oklab, var(--primary) ${Math.round(20 + r * 80)}%, var(--surface-2))`);

export function ProgressTab({ goals, logs, today, grace }: { goals: GoalRow[]; logs: LogRow[]; today: string; grace: Grace }) {
  const { t, lang } = useT();
  const loc = lang === "en" ? undefined : "en-PK";
  const [scope, setScope] = useState<"week" | "month">("week");
  const [month, setMonth] = useState(today.slice(0, 7));
  const [picked, setPicked] = useState<string | null>(null);
  const { msg, cheer } = useCheer();
  const active = goals.filter((g) => g.active);

  if (!active.length) return <Empty title={t("goals.tabProgress")} body={t("goals.noGoalsProgress")} />;

  const grid = monthGrid(month);
  const monthLabel = asDate(month + "-01").toLocaleDateString(loc, { month: "long", year: "numeric" });
  // Monday-first weekday labels from a known Monday (2024-01-01)
  const weekdays = Array.from({ length: 7 }, (_, i) => asDate(`2024-01-0${i + 1}`).toLocaleDateString(loc, { weekday: "narrow" }));
  const weeks = lastWeeks(today, 12);
  const longDate = (k: string) => asDate(k).toLocaleDateString(loc, { weekday: "long", day: "numeric", month: "long" });

  return (
    <div className="space-y-5">
      <Card>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-semibold">{scope === "week" ? t("goals.thisWeek") : t("goals.thisMonth")}</h2>
          <div role="group" aria-label={t("goals.tabProgress")} className="inline-flex rounded-full border border-line p-0.5 text-sm">
            {(["week", "month"] as const).map((s) => (
              <button key={s} type="button" aria-pressed={scope === s} onClick={() => setScope(s)}
                className={cx("min-h-10 rounded-full px-4", scope === s ? "bg-primary text-primary-ink" : "text-muted hover:text-ink")}>
                {s === "week" ? t("goals.thisWeek") : t("goals.thisMonth")}
              </button>
            ))}
          </div>
        </div>
        <ul className="space-y-3">
          {active.map((g) => {
            const s = scopeSummary(g, logs, today, scope);
            const pct = s.total ? s.met / s.total : 0;
            const label = s.unit === "days" ? t("goals.daysOf", s) : s.unit === "weeks" ? t("goals.weeksOf", s) : t("goals.countOf", s);
            return (
              <li key={g.id}>
                <div className="mb-1 flex items-baseline justify-between gap-2 text-sm">
                  <span className="min-w-0 truncate">{goalTitle(t, g)} <span className="text-xs text-muted">· {t(`goals.freq_${g.frequency}` as TKey)}</span></span>
                  <span className="shrink-0 tabular-nums text-muted">{label}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuemin={0} aria-valuemax={s.total} aria-valuenow={s.met} aria-label={goalTitle(t, g)}>
                  <motion.div className={cx("h-full rounded-full", pct >= 1 ? "bg-primary" : "bg-gold")} initial={{ width: 0 }} animate={{ width: `${pct * 100}%` }} transition={{ duration: 0.6 }} />
                </div>
              </li>
            );
          })}
        </ul>
      </Card>

      <Card>
        <div className="mb-3 flex items-center justify-between gap-2">
          <button type="button" onClick={() => setMonth(shiftMonth(month, -1))} aria-label={t("goals.prevMonth")} className="grid h-11 w-11 place-items-center rounded-full hover:bg-surface-2">‹</button>
          <h2 className="font-display text-lg font-semibold" aria-live="polite">{t("goals.calendar")} · {monthLabel}</h2>
          <button type="button" onClick={() => setMonth(shiftMonth(month, 1))} disabled={month >= today.slice(0, 7)} aria-label={t("goals.nextMonth")} className="grid h-11 w-11 place-items-center rounded-full hover:bg-surface-2 disabled:opacity-30">›</button>
        </div>
        <div role="grid" aria-label={monthLabel} className="grid gap-1">
          <div role="row" className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium uppercase text-muted">
            {weekdays.map((w, i) => <span role="columnheader" key={i}>{w}</span>)}
          </div>
          {grid.map((week, wi) => (
            <div role="row" key={wi} className="grid grid-cols-7 gap-1">
              {week.map((d, di) => {
                if (!d) return <span role="gridcell" key={di} />;
                const future = d > today;
                const r = future ? null : dayRatio(active, logs, d);
                const ring = dayRing(active, logs, d);
                const summary = future ? t("goals.future") : ring.total ? t("goals.dayRatio", ring) : t("goals.noDaily");
                const strong = r != null && r >= 0.6;
                return (
                  <span role="gridcell" key={d}>
                    <button type="button" disabled={future} onClick={() => setPicked(picked === d ? null : d)} aria-pressed={picked === d}
                      aria-label={t("goals.calendarDay", { date: longDate(d), summary })}
                      style={{ backgroundColor: heat(r) }}
                      className={cx("relative grid aspect-square min-h-11 w-full place-items-center rounded-lg text-sm tabular-nums transition",
                        !heat(r) && "bg-surface-2/60", strong ? "text-primary-ink" : "text-ink", future && "opacity-40",
                        d === today && "ring-2 ring-gold", picked === d && "outline outline-2 outline-offset-2 outline-primary")}>
                      {Number(d.slice(8))}
                      {r === 1 && <span aria-hidden className="absolute right-1 top-0.5 text-[9px] text-gold">✦</span>}
                    </button>
                  </span>
                );
              })}
            </div>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-end gap-1 text-[11px] text-muted" aria-hidden>
          {t("goals.legendLess")}
          {[0, 0.25, 0.5, 0.75, 1].map((r) => <span key={r} className="h-3 w-3 rounded-sm bg-surface-2/60" style={{ backgroundColor: heat(r) }} />)}
          {t("goals.legendMore")}
        </div>
        <p className="mt-2 text-xs text-muted">{t("goals.calendarHint")}</p>

        {picked && (
          <div className="mt-4 border-t border-line pt-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="font-display font-semibold">{longDate(picked)}</h3>
              <button type="button" onClick={() => setPicked(null)} className="min-h-11 rounded-lg px-3 text-xs text-muted hover:bg-surface-2">{t("goals.closeDay")}</button>
            </div>
            <ul className="space-y-3">
              {active.map((g) => (
                <GoalCard key={g.id} goal={g} goals={goals} logs={logs} day={picked} today={today} grace={grace} managing={false}
                  isFirst isLast onMove={() => {}} onMet={() => cheer()} />
              ))}
            </ul>
          </div>
        )}
      </Card>

      <Card>
        <h2 className="font-display text-lg font-semibold">{t("goals.history")}</h2>
        <p className="mb-3 text-xs text-muted">{t("goals.historyHint")}</p>
        <ul className="flex h-28 items-end gap-1.5">
          {weeks.map((w) => {
            const r = weekRatio(active, logs, w, today);
            const pct = Math.round((r ?? 0) * 100);
            const label = t("goals.weekOf", { date: asDate(w).toLocaleDateString(loc, { day: "numeric", month: "short" }), pct });
            return (
              <li key={w} className="flex h-full flex-1 flex-col justify-end" title={label}>
                <span className="sr-only">{label}</span>
                <div className="flex h-full items-end overflow-hidden rounded-md bg-surface-2" aria-hidden>
                  <motion.div className={cx("w-full rounded-md", pct >= 100 ? "bg-primary" : pct > 0 ? "bg-primary/70" : "bg-transparent")}
                    initial={{ height: 0 }} animate={{ height: `${pct}%` }} transition={{ duration: 0.6 }} />
                </div>
              </li>
            );
          })}
        </ul>
        <div className="mt-1 flex justify-between text-[10px] text-muted" aria-hidden>
          <span>{asDate(weeks[0]).toLocaleDateString(loc, { day: "numeric", month: "short" })}</span>
          <span>{t("goals.thisWeek")}</span>
        </div>
      </Card>
      <Cheer msg={msg} />
    </div>
  );
}
