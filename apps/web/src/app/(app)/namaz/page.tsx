"use client";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { dayKey, useMounted, useNow } from "@/client/hooks";
import { remove, rowsOf, upsert, useRows } from "@/client/store";
import { Button, Card, PageHeader, Ring, Skeleton, cx } from "@/components/ui";
import { ALL_PRAYERS, FARD, NAFL, type PrayerInfo, type PrayerKey } from "@/content/prayers";

type Log = { id: string; day: string; prayer: PrayerKey; status: string };
const STATUSES = [["on_time", "On time"], ["late", "Late"], ["qada", "Made up"], ["missed", "Missed"]] as const;

function Benefits({ p }: { p: PrayerInfo }) {
  return (
    <ul className="mt-3 space-y-3 border-t border-line pt-3">
      {p.benefits.map((b) => (
        <li key={b.reference} className="text-sm">
          <p className="leading-relaxed">“{b.text}”</p>
          <p className="mt-1 text-xs text-muted">{b.reference} · {b.grading}</p>
        </li>
      ))}
      <li className="text-xs text-muted">{p.when} · {p.rakat}</li>
    </ul>
  );
}

export default function NamazPage() {
  const mounted = useMounted();
  const now = useNow(60_000);
  const logs = useRows<Log>("prayerLogs");
  const [day, setDay] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const selected = day ?? dayKey(now);

  const byDay = useMemo(() => {
    const m = new Map<string, Map<string, Log>>();
    for (const l of logs) { if (!m.has(l.day)) m.set(l.day, new Map()); m.get(l.day)!.set(l.prayer, l); }
    return m;
  }, [logs]);
  const done = (d: string, k: PrayerKey) => { const l = byDay.get(d)?.get(k); return !!l && l.status !== "missed"; };

  const week = useMemo(() => {
    const base = new Date(selected + "T12:00:00");
    return Array.from({ length: 7 }, (_, i) => { const d = new Date(base); d.setDate(base.getDate() - 6 + i); return { k: dayKey(d), d }; });
  }, [selected]);

  const stats = useMemo(() => {
    const today = dayKey(now);
    const fardDone = (d: string) => FARD.filter((p) => done(d, p.key)).length;
    // streak = consecutive days (ending today, or yesterday if today isn't finished) with all 5 fard
    let streak = 0; const d = new Date(today + "T12:00:00");
    if (fardDone(today) < 5) d.setDate(d.getDate() - 1);
    for (let i = 0; i < 400; i++, d.setDate(d.getDate() - 1)) { if (fardDone(dayKey(d)) === 5) streak++; else break; }
    const month = today.slice(0, 7);
    const tahajjudNights = [...byDay].filter(([k, m]) => k.startsWith(month) && m.get("tahajjud") && m.get("tahajjud")!.status !== "missed").length;
    return { streak, tahajjudNights };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [byDay, now]);

  const motivation = useMemo(() => {
    const pool = NAFL.flatMap((p) => p.benefits.map((b) => ({ p, b })));
    const n = Math.floor(now.getTime() / 86_400_000);
    return pool[n % pool.length];
  }, [now]);

  if (!mounted) return <Skeleton className="h-96" />;
  const fardCount = FARD.filter((p) => done(selected, p.key)).length;
  const naflCount = NAFL.filter((p) => done(selected, p.key)).length;

  const setFard = (k: PrayerKey, status: string) => {
    const ex = rowsOf("prayerLogs").find((l) => l.day === selected && l.prayer === k);
    if (!status) { if (ex) remove("prayerLogs", ex.id); return; }
    upsert("prayerLogs", { day: selected, prayer: k, status }, ex?.id);
  };
  const toggleNafl = (k: PrayerKey) => {
    const ex = rowsOf("prayerLogs").find((l) => l.day === selected && l.prayer === k);
    if (ex) remove("prayerLogs", ex.id); else upsert("prayerLogs", { day: selected, prayer: k, status: "on_time" });
  };
  const logOf = (k: PrayerKey) => byDay.get(selected)?.get(k);

  return (
    <>
      <PageHeader title="Namaz tracker" arabicTitle="الصلاة" subtitle="Track your five daily prayers and the voluntary prayers that draw you closer — with the reward each one carries." />

      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="relative mb-5 overflow-hidden rounded-3xl bg-primary p-6 text-primary-ink">
        <div className="pattern pointer-events-none absolute inset-0 invert" aria-hidden />
        <p className="relative text-xs uppercase tracking-wide opacity-80">Motivation · {motivation.p.name}</p>
        <blockquote className="font-display relative mt-2 text-xl leading-snug">“{motivation.b.text}”</blockquote>
        <p className="relative mt-2 text-xs opacity-80">{motivation.b.reference} · {motivation.b.grading}</p>
      </motion.div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-3">
        <div className="min-w-0 space-y-5 lg:col-span-2">
          <Card>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <label className="text-sm font-medium">Day <input type="date" value={selected} max={dayKey(now)} onChange={(e) => e.target.value && setDay(e.target.value)} className="ml-2 min-h-10 rounded-lg border border-line bg-bg px-2" /></label>
              {selected !== dayKey(now) && <Button variant="ghost" onClick={() => setDay(null)}>Today</Button>}
            </div>

            <h2 className="font-display mb-2 text-lg font-semibold">Fard prayers</h2>
            <ul className="space-y-2">
              {FARD.map((p) => {
                const l = logOf(p.key);
                return (
                  <li key={p.key} className="rounded-2xl border border-line p-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <span lang="ar" className="arabic w-16 text-xl leading-none text-gold">{p.arabic}</span>
                      <span className="font-medium">{p.name}</span>
                      <select aria-label={`${p.name} status`} value={l?.status ?? ""} onChange={(e) => setFard(p.key, e.target.value)}
                        className={cx("ml-auto min-h-10 rounded-lg border px-2 text-sm", l && l.status !== "missed" ? "border-primary bg-primary-soft text-primary" : "border-line bg-bg")}>
                        <option value="">Not recorded</option>{STATUSES.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
                      </select>
                      <button className="min-h-10 rounded-lg px-2 text-xs text-primary" aria-expanded={open === p.key} onClick={() => setOpen(open === p.key ? null : p.key)}>{open === p.key ? "Hide" : "Why it matters"}</button>
                    </div>
                    <AnimatePresence initial={false}>{open === p.key && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden"><Benefits p={p} /></motion.div>}</AnimatePresence>
                  </li>
                );
              })}
            </ul>

            <h2 className="font-display mb-1 mt-6 text-lg font-semibold">Voluntary (nafl) prayers</h2>
            <p className="mb-2 text-sm text-muted">Optional, but loved by Allah. Tick what you prayed today.</p>
            <ul className="space-y-2">
              {NAFL.map((p) => {
                const on = !!logOf(p.key) && logOf(p.key)!.status !== "missed";
                return (
                  <li key={p.key} className={cx("rounded-2xl border p-3", on ? "border-primary bg-primary-soft/40" : "border-line")}>
                    <div className="flex flex-wrap items-center gap-3">
                      <input type="checkbox" checked={on} onChange={() => toggleNafl(p.key)} aria-label={`I prayed ${p.name}`} className="h-6 w-6 shrink-0 accent-[var(--primary)]" />
                      <span lang="ar" className="arabic text-xl leading-none text-gold">{p.arabic}</span>
                      <span className="min-w-[9rem] flex-1"><span className="block font-medium">{p.name}</span><span className="block text-xs text-muted">{p.blurb}</span></span>
                      <button className="min-h-10 rounded-lg px-2 text-xs text-primary" aria-expanded={open === p.key} onClick={() => setOpen(open === p.key ? null : p.key)}>{open === p.key ? "Hide" : "Benefits"}</button>
                    </div>
                    <AnimatePresence initial={false}>{open === p.key && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden"><Benefits p={p} /></motion.div>}</AnimatePresence>
                  </li>
                );
              })}
            </ul>
            <p className="mt-4 text-xs text-muted">Rewards are paraphrased from the cited hadith collections. Details such as rak'ah counts differ between schools — follow your own.</p>
          </Card>
        </div>

        <div className="space-y-5">
          <Card className="flex items-center justify-around gap-2">
            <Ring value={fardCount / 5} label={`${fardCount}/5`} sub="fard" />
            <Ring value={naflCount / NAFL.length} label={`${naflCount}/${NAFL.length}`} sub="nafl" tone="gold" />
          </Card>
          <Card>
            <h2 className="font-display mb-2 text-lg font-semibold">Consistency</h2>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-muted">Full-day streak (all 5)</dt><dd className="font-semibold tabular-nums">🔥 {stats.streak} day{stats.streak === 1 ? "" : "s"}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Tahajjud nights this month</dt><dd className="font-semibold tabular-nums">{stats.tahajjudNights}</dd></div>
            </dl>
          </Card>
          <Card>
            <h2 className="font-display mb-3 text-lg font-semibold">This week</h2>
            <div className="overflow-x-auto"><table className="w-full text-center text-xs">
              <caption className="sr-only">Prayers completed over the last 7 days</caption>
              <thead><tr><th className="text-left" />{week.map((w) => <th key={w.k} className={cx("pb-1 font-medium", w.k === selected ? "text-primary" : "text-muted")}><button className="min-h-11 min-w-9 px-1" onClick={() => setDay(w.k)}>{w.d.toLocaleDateString(undefined, { weekday: "narrow" })}</button></th>)}</tr></thead>
              <tbody>
                {ALL_PRAYERS.map((p) => (
                  <tr key={p.key}><th scope="row" className="py-0.5 pr-2 text-left font-normal text-muted">{p.name.split(" ")[0]}</th>
                    {week.map((w) => <td key={w.k} className="py-0.5"><span className={cx("mx-auto block h-3.5 w-3.5 rounded-full", done(w.k, p.key) ? (p.kind === "fard" ? "bg-primary" : "bg-gold") : "bg-surface-2")} title={`${p.name} ${w.k}`} /></td>)}</tr>
                ))}
              </tbody>
            </table></div>
          </Card>
        </div>
      </div>
    </>
  );
}
