"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { dayKey, useMounted, useNow, usePrayerConfig } from "@/client/hooks";
import { useSettings } from "@/client/settings";
import { Button, Card, PageHeader, Ring, Skeleton, cx } from "@/components/ui";
import { formatInZone, prayerTimesFor } from "@/lib/prayer";
import { hijriOf, isOddLastTenNight, ramadanInfo, upcomingEvents } from "@/lib/hijri";

export default function CalendarPage() {
  const mounted = useMounted();
  const now = useNow(60_000);
  const s = useSettings();
  const cfg = usePrayerConfig();
  const [msg, setMsg] = useState("");
  const ram = useMemo(() => ramadanInfo(now, s.hijriAdjustment), [now, s.hijriAdjustment]);
  const tz = s.location?.timezone ?? "UTC";

  const rows = useMemo(() => Array.from({ length: ram.length }, (_, i) => {
    const d = new Date(ram.start.getUTCFullYear(), ram.start.getUTCMonth(), ram.start.getUTCDate() + i, 12);
    const h = hijriOf(d, s.hijriAdjustment);
    const t = cfg ? prayerTimesFor(d, cfg) : null;
    return { n: i + 1, d, h, suhoor: t ? formatInZone(t.fajr, tz) : "—", iftar: t ? formatInZone(t.maghrib, tz) : "—", odd: isOddLastTenNight(i + 1, ram.length), lastTen: i + 1 >= 21 };
  }), [ram, cfg, tz, s.hijriAdjustment]);
  const events = useMemo(() => upcomingEvents(now, 400, s.hijriAdjustment), [now, s.hijriAdjustment]);

  if (!mounted) return <Skeleton className="h-96" />;
  const today = dayKey(now);
  const progress = ram.isRamadan ? (ram.dayNumber! - 1) / ram.length : 0;
  const text = () => `Ramadan ${ram.hijriYear} timetable${s.location ? ` — ${s.location.label}` : ""}\n` + rows.map((r) => `${r.n}. ${r.d.toLocaleDateString(undefined, { day: "numeric", month: "short" })}  Suhoor ends ${r.suhoor} · Iftar ${r.iftar}`).join("\n") + "\n\nDates are calculated and may differ by a day with local moon sighting.";
  async function share() {
    try {
      if (navigator.share) await navigator.share({ title: `Ramadan ${ram.hijriYear} timetable`, text: text() });
      else { await navigator.clipboard.writeText(text()); setMsg("Timetable copied to clipboard."); }
    } catch (e) { if ((e as Error).name !== "AbortError") setMsg("Couldn't share. Try Print instead."); }
  }

  return (
    <>
      <PageHeader title={`Ramadan ${ram.hijriYear}`} arabicTitle="رمضان" subtitle={`${ram.length} days · expected ${ram.start.toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })} → ${ram.end.toLocaleDateString(undefined, { day: "numeric", month: "long", timeZone: "UTC" })}`}
        action={<div className="no-print flex gap-2"><Button variant="ghost" onClick={share}>Share</Button><Button variant="ghost" onClick={() => window.print()}>Print</Button></div>} />
      {msg && <p role="status" className="mb-3 text-sm text-muted">{msg}</p>}

      <div className="mb-5 grid gap-4 md:grid-cols-3">
        <Card className="flex items-center gap-4"><Ring value={progress} label={ram.isRamadan ? ram.dayNumber! : "—"} sub={ram.isRamadan ? `of ${ram.length}` : "not started"} tone="gold" /><div className="text-sm"><p className="font-display text-lg font-semibold">{ram.isRamadan ? "Ramadan in progress" : `${ram.daysUntilStart} days to go`}</p><p className="text-muted">{ram.isRamadan ? `${ram.daysUntilEid} days until Eid` : "Expected start"}</p></div></Card>
        <Card className="md:col-span-2"><p className="text-xs uppercase tracking-wide text-gold">Last ten nights</p>
          <p className="mt-1 text-sm">The last ten nights begin on the evening of day 20. <b>Laylat al-Qadr</b> is sought in the odd nights (21, 23, 25, 27, 29) — its exact night is not known, so make every night count.</p>
          <p className="mt-2 text-xs text-muted">The calendar is calculated (Umm al-Qura). Local moon sighting may shift Ramadan by a day — adjust in <Link href="/settings" className="text-primary underline">Settings</Link>.</p></Card>
      </div>

      {!cfg && <Card className="no-print mb-5"><p className="text-sm">Suhoor and iftar times need your location. <Link href="/settings" className="text-primary underline">Set location</Link></p></Card>}

      <Card>
        <div className="overflow-x-auto"><table className="w-full min-w-[560px] text-sm tabular-nums">
          <caption className="mb-3 text-left font-display text-lg font-semibold">Suhoor & Iftar timetable{s.location ? ` — ${s.location.label}` : ""}</caption>
          <thead><tr className="text-left text-xs uppercase tracking-wide text-muted"><th className="py-2 pr-3">Day</th><th className="pr-3">Gregorian</th><th className="pr-3">Hijri</th><th className="pr-3">Suhoor ends (Fajr)</th><th className="pr-3">Iftar (Maghrib)</th><th /></tr></thead>
          <tbody>{rows.map((r) => (
            <tr key={r.n} className={cx("border-t border-line", dayKey(r.d) === today && "bg-gold-soft/50 font-semibold", r.lastTen && "bg-primary-soft/30")}>
              <th scope="row" className="py-1.5 pr-3 text-left">{r.n}</th><td className="pr-3">{r.d.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })}</td>
              <td className="pr-3">{r.h.day} {r.h.monthName}</td><td className="pr-3">{r.suhoor}</td><td className="pr-3">{r.iftar}</td>
              <td className="text-xs text-gold">{r.odd ? "Odd night — seek Laylat al-Qadr" : r.lastTen ? "Last ten" : ""}</td></tr>))}</tbody></table></div>
        <p className="mt-3 text-xs text-muted">Method: {s.method}. Times shown in {tz}. Eid al-Fitr is expected on {ram.eid.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" })} (subject to moon sighting).</p>
      </Card>

      <Card className="no-print mt-5">
        <h2 className="font-display mb-3 text-lg font-semibold">Upcoming Islamic dates</h2>
        <ul className="divide-y divide-line text-sm">
          {events.slice(0, 10).map((e) => (
            <li key={e.event.key + e.date.toISOString()} className="flex flex-wrap items-baseline justify-between gap-2 py-2.5">
              <span><span className="font-medium">{e.event.name}</span>{e.event.note && <span className="block text-xs text-muted">{e.event.note}</span>}</span>
              <span className="text-muted">{e.date.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "long", year: "numeric" })} · {e.inDays === 0 ? "today" : `in ${e.inDays} days`}</span></li>))}
        </ul>
      </Card>
    </>
  );
}
