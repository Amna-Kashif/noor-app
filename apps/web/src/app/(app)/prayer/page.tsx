"use client";
import { useMemo, useState } from "react";
import { dayKey, useMounted, useNow, usePrayerConfig } from "@/client/hooks";
import { updateSettings, useSettings } from "@/client/settings";
import { rowsOf, upsert, useRows } from "@/client/store";
import { Button, Card, Empty, PageHeader, Skeleton, cx, inputCls } from "@/components/ui";
import { LocationPicker } from "@/components/LocationPicker";
import { FARD_PRAYERS, HIGH_LAT_RULES, METHODS, type MethodKey, type PrayerName, formatCountdown, formatInZone, nextPrayer, prayerTimesFor } from "@/lib/prayer";

const LABEL: Record<PrayerName, string> = { fajr: "Fajr", sunrise: "Sunrise", dhuhr: "Dhuhr", asr: "Asr", maghrib: "Maghrib", isha: "Isha" };
const ORDER: PrayerName[] = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"];
const STATUSES = [["on_time", "On time"], ["late", "Late"], ["qada", "Made up (qada)"], ["missed", "Missed"]] as const;

export default function PrayerPage() {
  const mounted = useMounted();
  const now = useNow(1000);
  const s = useSettings();
  const cfg = usePrayerConfig();
  const logs = useRows("prayerLogs");
  const [month, setMonth] = useState(() => { const d = new Date(); return { y: d.getFullYear(), m: d.getMonth() }; });
  const [editLoc, setEditLoc] = useState(false);

  const tz = s.location?.timezone ?? "UTC";
  const monthRows = useMemo(() => {
    if (!cfg) return [];
    const n = new Date(month.y, month.m + 1, 0).getDate();
    return Array.from({ length: n }, (_, i) => { const d = new Date(month.y, month.m, i + 1, 12); return { d, t: prayerTimesFor(d, cfg) }; });
  }, [cfg, month]);

  if (!mounted) return <Skeleton className="h-96" />;
  if (!cfg || editLoc) {
    return (<><PageHeader title="Prayer times" subtitle="Choose where to calculate prayer times." />
      <Card><LocationPicker onDone={() => setEditLoc(false)} /></Card></>);
  }

  const today = dayKey(now);
  const times = prayerTimesFor(now, cfg);
  const nxt = nextPrayer(now, cfg);
  const logFor = (p: string) => logs.find((l) => l.day === today && l.prayer === p);
  const setLog = (p: string, status: string) => { const ex = rowsOf("prayerLogs").find((l) => l.day === today && l.prayer === p); upsert("prayerLogs", { day: today, prayer: p, status }, ex?.id); };
  const adj = (p: PrayerName) => s.adjustments[p] ?? 0;
  const monthLabel = new Date(month.y, month.m, 1).toLocaleDateString(undefined, { month: "long", year: "numeric" });
  const shift = (n: number) => setMonth(({ y, m }) => { const d = new Date(y, m + n, 1); return { y: d.getFullYear(), m: d.getMonth() }; });

  return (
    <>
      <PageHeader title="Prayer times" arabicTitle="الصلاة" subtitle={`${s.location!.label} · ${METHODS[s.method].label} · ${s.madhab === "hanafi" ? "Hanafi" : "Shafiʿi/Maliki/Hanbali"} Asr`}
        action={<Button variant="ghost" onClick={() => setEditLoc(true)}>Change location</Button>} />

      <div className="grid gap-5 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <div className="mb-4 flex items-baseline justify-between"><h2 className="font-display text-lg font-semibold">Today</h2>
            <p className="text-sm text-muted">{LABEL[nxt.name]} in <span className="font-semibold tabular-nums text-primary">{formatCountdown(nxt.at.getTime() - now.getTime())}</span></p></div>
          <ul className="divide-y divide-line">
            {ORDER.map((p) => {
              const fard = p !== "sunrise"; const log = fard ? logFor(p) : undefined;
              return (
                <li key={p} className={cx("flex flex-wrap items-center gap-3 py-3", nxt.name === p && "rounded-xl bg-gold-soft/30 px-3")}>
                  <span className="w-24 font-medium">{LABEL[p]}</span>
                  <span className="font-display text-xl font-semibold tabular-nums">{formatInZone(times[p], tz)}</span>
                  {fard ? (
                    <select aria-label={`${LABEL[p]} status`} value={log?.status as string ?? ""} onChange={(e) => e.target.value && setLog(p, e.target.value)}
                      className="ml-auto min-h-10 rounded-lg border border-line bg-bg px-2 text-sm">
                      <option value="">Not recorded</option>{STATUSES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                    </select>
                  ) : <span className="ml-auto text-xs text-muted">Not a prayer time</span>}
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-xs text-muted">Completed today: {FARD_PRAYERS.filter((p) => { const l = logFor(p); return l && l.status !== "missed"; }).length} of 5</p>
        </Card>

        <Card className="space-y-4 lg:col-span-2">
          <h2 className="font-display text-lg font-semibold">Calculation</h2>
          <label className="block text-sm"><span className="mb-1 block font-medium">Method</span>
            <select className={inputCls} value={s.method} onChange={(e) => updateSettings({ method: e.target.value as MethodKey })}>
              {Object.entries(METHODS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select>
            <span className="mt-1 block text-xs text-muted">{METHODS[s.method].note}</span></label>
          <label className="block text-sm"><span className="mb-1 block font-medium">Asr (madhab)</span>
            <select className={inputCls} value={s.madhab} onChange={(e) => updateSettings({ madhab: e.target.value as "shafi" | "hanafi" })}>
              <option value="shafi">Standard — Shafiʿi, Maliki, Hanbali (shadow = 1×)</option><option value="hanafi">Hanafi (shadow = 2×)</option></select></label>
          <label className="block text-sm"><span className="mb-1 block font-medium">High-latitude rule</span>
            <select className={inputCls} value={s.highLatitudeRule} onChange={(e) => updateSettings({ highLatitudeRule: e.target.value as typeof HIGH_LAT_RULES[number] })}>
              <option value="auto">Automatic (recommended for your latitude)</option><option value="MiddleOfTheNight">Middle of the night</option>
              <option value="SeventhOfTheNight">One-seventh of the night</option><option value="TwilightAngle">Twilight angle</option></select>
            <span className="mt-1 block text-xs text-muted">Matters only far from the equator, where twilight may never end in summer.</span></label>
          <details className="text-sm"><summary className="cursor-pointer font-medium">Manual adjustments (minutes)</summary>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {ORDER.map((p) => (
                <label key={p} className="text-xs text-muted">{LABEL[p]}
                  <input type="number" min={-30} max={30} value={adj(p)} className={cx(inputCls, "!min-h-9 mt-0.5")}
                    onChange={(e) => updateSettings({ adjustments: { ...s.adjustments, [p]: Math.max(-30, Math.min(30, Math.trunc(Number(e.target.value) || 0))) } })} />
                </label>))}
            </div></details>
          <p className="rounded-xl bg-surface-2 p-3 text-xs text-muted">Methods differ mainly in the sun angles used for Fajr and Isha, so those two can vary by 10–30 minutes. Use the method your local mosque follows.</p>
        </Card>
      </div>

      <Card className="mt-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 no-print">
          <h2 className="font-display text-lg font-semibold">Monthly timetable — {monthLabel}</h2>
          <div className="flex gap-2"><Button variant="ghost" onClick={() => shift(-1)} aria-label="Previous month">←</Button><Button variant="ghost" onClick={() => shift(1)} aria-label="Next month">→</Button><Button variant="ghost" onClick={() => window.print()}>Print</Button></div>
        </div>
        {monthRows.length === 0 ? <Empty title="No data" body="Pick a location first." /> : (
          <div className="overflow-x-auto"><table className="w-full min-w-[560px] text-sm tabular-nums">
            <caption className="sr-only">Prayer times for {monthLabel}</caption>
            <thead><tr className="text-left text-xs uppercase tracking-wide text-muted"><th className="py-2 pr-2">Date</th>{ORDER.map((p) => <th key={p} className="py-2 pr-2">{LABEL[p]}</th>)}</tr></thead>
            <tbody>{monthRows.map(({ d, t }) => (
              <tr key={d.getDate()} className={cx("border-t border-line", dayKey(d) === today && "bg-gold-soft/40 font-semibold")}>
                <th scope="row" className="py-1.5 pr-2 text-left font-medium">{d.toLocaleDateString(undefined, { weekday: "short", day: "numeric" })}</th>
                {ORDER.map((p) => <td key={p} className="py-1.5 pr-2">{formatInZone(t[p], tz)}</td>)}
              </tr>))}</tbody></table></div>)}
      </Card>
    </>
  );
}
