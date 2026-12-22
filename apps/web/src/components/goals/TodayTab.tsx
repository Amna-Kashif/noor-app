"use client";
import { useState } from "react";
import { HABIT_PRESETS } from "@/content/habit-presets";
import { DraftNote } from "@/components/LangSwitch";
import { useT } from "@/i18n";
import { Button, Card, Empty, Ring } from "@/components/ui";
import { dayRing } from "@/lib/habits";
import { AddGoalPanel } from "./AddGoalPanel";
import { Cheer, useCheer } from "./controls";
import { addRecommended, goalTitle, setActive, setPosition } from "./data";
import { GoalCard } from "./GoalCard";
import { movePositions, type Grace, type GoalRow, type LogRow } from "./model";

/** Verified in the source: Sahih al-Bukhari 6464 (shown as a paraphrase, never as a verbatim quote). */
export function ConsistencyHadith() {
  const { t } = useT();
  return (
    <figure className="rounded-xl border border-gold/40 bg-gold-soft/30 px-4 py-3 text-sm">
      <blockquote className="leading-relaxed">{t("goals.hadithParaphrase")}</blockquote>
      <figcaption className="mt-1 text-xs text-muted">— {t("goals.hadithRef")}</figcaption>
      <DraftNote className="mt-2" />
    </figure>
  );
}

export function TodayTab({ goals, logs, today, grace }: { goals: GoalRow[]; logs: LogRow[]; today: string; grace: Grace }) {
  const { t } = useT();
  const [managing, setManaging] = useState(false);
  const [adding, setAdding] = useState(false);
  const { msg, cheer } = useCheer();
  const active = goals.filter((g) => g.active);
  const paused = goals.filter((g) => !g.active);
  const ring = dayRing(goals, logs, today);

  if (!goals.length) {
    const rec = HABIT_PRESETS.filter((p) => p.recommended).map((p) => t(p.titleKey)).join(", ");
    return (
      <div className="space-y-5">
        <Empty title={t("goals.emptyTitle")} body={t("goals.emptyBody")} action={
          <div className="flex flex-col items-center gap-2">
            <Button onClick={() => addRecommended(t, goals)}>{t("goals.startRecommended")}</Button>
            <p className="max-w-sm text-xs text-muted">{t("goals.recommendedList", { list: rec })}</p>
          </div>} />
        <Card>
          <h2 className="font-display mb-3 text-lg font-semibold">{t("goals.orPick")}</h2>
          <AddGoalPanel goals={goals} />
        </Card>
        <ConsistencyHadith />
      </div>
    );
  }

  const onMet = (g: GoalRow) => {
    const willCompleteDay = g.frequency === "daily" && ring.total > 0 && ring.met + 1 === ring.total;
    cheer(willCompleteDay ? t("goals.allDone") : undefined);
  };
  const move = (id: string, dir: -1 | 1) => { for (const [gid, pos] of movePositions(active, id, dir)) setPosition(gid, pos); };
  const ringMsg = !ring.total ? t("goals.ringEmpty") : ring.met === ring.total ? t("goals.allDone") : ring.met ? t("goals.partway") : t("goals.notYet");

  return (
    <div className="space-y-5">
      <Card className="flex flex-col items-center gap-4 sm:flex-row sm:items-center">
        <Ring value={ring.pct} size={112} stroke={10} label={`${ring.met}/${ring.total}`} sub={t("goals.todayRing")} />
        <div className="flex-1 space-y-1 text-center sm:text-left">
          {ring.total > 0 && <p className="text-sm text-muted">{t("goals.ringSummary", { met: ring.met, total: ring.total })}</p>}
          <p className="font-display text-lg font-semibold">{ringMsg}</p>
          <p className="text-xs text-muted">{t("goals.missedNote")}</p>
        </div>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button variant={adding ? "soft" : "ghost"} onClick={() => setAdding((a) => !a)} aria-expanded={adding}>＋ {t("goals.addGoal")}</Button>
        {active.length > 0 && (
          <Button variant={managing ? "soft" : "ghost"} onClick={() => setManaging((m) => !m)} aria-pressed={managing}>
            {managing ? t("goals.manageDone") : t("goals.manage")}
          </Button>
        )}
      </div>
      {adding && <Card><AddGoalPanel goals={goals} onClose={() => setAdding(false)} /></Card>}

      <ul className="space-y-3">
        {active.map((g, i) => (
          <GoalCard key={g.id} goal={g} goals={goals} logs={logs} day={today} today={today} grace={grace} managing={managing}
            isFirst={i === 0} isLast={i === active.length - 1} onMove={(dir) => move(g.id, dir)} onMet={() => onMet(g)} />
        ))}
      </ul>

      {paused.length > 0 && (
        <Card className="bg-surface-2/50">
          <h2 className="font-display text-base font-semibold">{t("goals.paused")}</h2>
          <p className="mb-2 text-xs text-muted">{t("goals.pausedHint")}</p>
          <ul className="divide-y divide-line">
            {paused.map((g) => {
              const title = goalTitle(t, g);
              return (
                <li key={g.id} className="flex items-center justify-between gap-3 py-1.5">
                  <span className="text-sm text-muted">{title}</span>
                  <Button variant="ghost" className="!min-h-11 text-xs" onClick={() => setActive(g.id, true)} aria-label={t("goals.resumeGoal", { title })}>{t("goals.resume")}</Button>
                </li>
              );
            })}
          </ul>
        </Card>
      )}

      <ConsistencyHadith />
      <Cheer msg={msg} />
    </div>
  );
}
