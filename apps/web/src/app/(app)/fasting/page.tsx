"use client";
import { useMemo, useState } from "react";
import { dayKey, useMounted, useNow } from "@/client/hooks";
import { useSettings } from "@/client/settings";
import { rowsOf, upsert, useRows } from "@/client/store";
import { Button, Card, PageHeader, Ring, Skeleton, cx } from "@/components/ui";
import { ramadanInfo } from "@/lib/hijri";

const STATUS = [
  { v: "fasted", label: "Fasted", tone: "bg-primary text-primary-ink" },
  { v: "not_fasted", label: "Did not fast", tone: "bg-gold-soft text-ink" },
  { v: "exempt", label: "Exempt", tone: "bg-surface-2 text-ink" },
] as const;
type Kind = "ramadan" | "qada" | "voluntary";

export default function FastingPage() {
  const mounted = useMounted();
  const now = useNow(60_000);
  const s = useSettings();
  const logs = useRows("fastingLogs");
  const [kind, setKind] = useState<Kind>("ramadan");
  const [date, setDate] = useState<string | null>(null);
  const ram = useMemo(() => ramadanInfo(now, s.hijriAdjustment), [now, s.hijriAdjustment]);

  const days = useMemo(() => Array.from({ length: ram.length }, (_, i) => {
    const d = new Date(ram.start.getUTCFullYear(), ram.start.getUTCMonth(), ram.start.getUTCDate() + i, 12);
    return { n: i + 1, key: dayKey(d), d };
  }), [ram]);

  const stats = useMemo(() => {
    const r = logs.filter((l) => l.kind === "ramadan" && days.some((d) => d.key === l.day));
    const fasted = r.filter((l) => l.status === "fasted").length;
    const notFasted = r.filter((l) => l.status === "not_fasted").length;
    const exempt = r.filter((l) => l.status === "exempt").length;
    // streak: consecutive "fasted" days ending at the latest recorded day up to today
    const todayKey = dayKey(now);
    let streak = 0;
    for (let i = days.length - 1; i >= 0; i--) {
      if (days[i].key > todayKey) continue;
      if (r.find((l) => l.day === days[i].key)?.status === "fasted") streak++; else break;
    }
    const qadaDone = logs.filter((l) => l.kind === "qada" && l.status === "fasted").length;
    return { fasted, notFasted, exempt, streak, qadaDone };
  }, [logs, days, now]);

  if (!mounted) return <Skeleton className="h-96" />;
  const today = dayKey(now);
  const selected = date ?? today;
  const rec = logs.find((l) => l.day === selected && l.kind === kind);
  const save = (patch: Record<string, unknown>) => {
    const ex = rowsOf("fastingLogs").find((l) => l.day === selected && l.kind === kind);
    upsert("fastingLogs", { day: selected, kind, status: (ex?.status as string) ?? "fasted", suhoor: !!ex?.suhoor, iftar: !!ex?.iftar, note: (ex?.note as string) ?? null, ...patch }, ex?.id);
  };
  const qadaOwed = stats.notFasted; // days not fasted in Ramadan, shown as a neutral count — no judgement

  return (
    <>
      <PageHeader title="Fasting tracker" arabicTitle="الصيام" subtitle="A private record between you and Allah. Record what happened — there's no need to give a reason." />
      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Fast type">
            {([["ramadan", "Ramadan"], ["qada", "Qada (make-up)"], ["voluntary", "Voluntary"]] as const).map(([v, l]) => (
              <button key={v} role="tab" aria-selected={kind === v} onClick={() => setKind(v)} className={cx("min-h-10 rounded-full px-4 text-sm font-medium", kind === v ? "bg-primary text-primary-ink" : "border border-line text-muted hover:bg-surface-2")}>{l}</button>))}
          </div>

          <div className="mb-3 flex flex-wrap items-center gap-3">
            <label className="text-sm font-medium">Date
              <input type="date" value={selected} onChange={(e) => e.target.value && setDate(e.target.value)} className="ml-2 min-h-10 rounded-lg border border-line bg-bg px-2" /></label>
            {selected !== today && <Button variant="ghost" onClick={() => setDate(null)}>Today</Button>}
          </div>

          <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Fasting status">
            {STATUS.map((o) => (
              <button key={o.v} role="radio" aria-checked={rec?.status === o.v} onClick={() => save({ status: o.v })}
                className={cx("min-h-14 rounded-2xl border text-sm font-semibold", rec?.status === o.v ? `${o.tone} border-transparent` : "border-line hover:bg-surface-2")}>{o.label}</button>))}
          </div>

          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {([["suhoor", "Ate suhoor"], ["iftar", "Broke fast at iftar"]] as const).map(([k, l]) => (
              <label key={k} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-line px-3">
                <input type="checkbox" className="h-5 w-5 accent-[var(--primary)]" checked={!!rec?.[k]} onChange={(e) => save({ [k]: e.target.checked })} />{l}</label>))}
          </div>
          <label className="mt-4 block text-sm"><span className="mb-1 block font-medium">Personal note (private)</span>
            <textarea key={`${selected}-${kind}`} defaultValue={(rec?.note as string) ?? ""} maxLength={2000} rows={3} onBlur={(e) => { if (e.target.value !== ((rec?.note as string) ?? "")) save({ note: e.target.value || null }); }}
              className="w-full rounded-xl border border-line bg-bg p-3" placeholder="How did the day feel?" /></label>
        </Card>

        <div className="space-y-5">
          <Card className="flex items-center gap-5">
            <Ring value={stats.fasted / ram.length} label={`${stats.fasted}`} sub={`of ${ram.length}`} size={96} tone="gold" />
            <div className="text-sm"><p className="font-display text-lg font-semibold">Ramadan {ram.hijriYear}</p><p className="text-muted">🔥 Streak: {stats.streak} day{stats.streak === 1 ? "" : "s"}</p><p className="text-muted">Exempt: {stats.exempt}</p></div>
          </Card>
          <Card><h2 className="font-display text-lg font-semibold">Qada fasts</h2>
            <p className="mt-1 text-sm text-muted">Days to make up after Ramadan (from days not fasted): <span className="font-semibold text-ink">{qadaOwed}</span><br />Make-up fasts recorded: <span className="font-semibold text-ink">{stats.qadaDone}</span></p>
            <p className="mt-2 text-xs text-muted">Switch to the “Qada” tab above to record a make-up fast.</p></Card>
        </div>
      </div>

      <Card className="mt-5">
        <h2 className="font-display mb-3 text-lg font-semibold">Ramadan overview</h2>
        <ol className="grid grid-cols-5 gap-2 sm:grid-cols-6 md:grid-cols-10">
          {days.map(({ n, key, d }) => {
            const l = logs.find((x) => x.kind === "ramadan" && x.day === key);
            const color = l?.status === "fasted" ? "bg-primary text-primary-ink" : l?.status === "not_fasted" ? "bg-gold-soft" : l?.status === "exempt" ? "bg-surface-2" : "border border-line";
            return (<li key={key}><button onClick={() => { setKind("ramadan"); setDate(key); }} aria-label={`Day ${n}, ${d.toLocaleDateString()}, ${l ? l.status : "not recorded"}`}
              className={cx("grid aspect-square w-full place-items-center rounded-xl text-sm font-medium", color, key === today && "ring-2 ring-gold")}>{n}</button></li>);
          })}
        </ol>
        <p className="mt-3 text-xs text-muted">Dates follow the calculated calendar. Adjust by ±1–2 days in Settings if your community starts on a different day.</p>
      </Card>
    </>
  );
}
