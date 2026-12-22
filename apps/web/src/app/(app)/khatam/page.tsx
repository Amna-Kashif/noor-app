"use client";
import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { dayKey, useMounted, useNow } from "@/client/hooks";
import { remove, upsert, useRows } from "@/client/store";
import { Button, Card, Empty, Field, PageHeader, Ring, Skeleton, cx, inputCls } from "@/components/ui";

type Plan = { id: string; name: string; startDate: string; targetDate: string; totalUnits: number; completedUnits: number; completedAt?: string | null };

const MS = 86_400_000;
const utc = (k: string) => Date.parse(k + "T00:00:00Z");
const diffDays = (a: string, b: string) => Math.round((utc(b) - utc(a)) / MS);
const addDays = (k: string, n: number) => new Date(utc(k) + n * MS).toISOString().slice(0, 10);

function stats(p: Plan, today: string) {
  const span = Math.max(1, diffDays(p.startDate, p.targetDate));
  const daysLeft = Math.max(0, diffDays(today, p.targetDate));
  const elapsed = Math.min(span, Math.max(0, diffDays(p.startDate, today)));
  const remaining = p.totalUnits - p.completedUnits;
  const expected = Math.min(p.totalUnits, Math.ceil((p.totalUnits * elapsed) / span));
  const perDay = remaining === 0 ? 0 : Math.ceil(remaining / Math.max(1, daysLeft));
  const delta = p.completedUnits - expected;
  return { span, daysLeft, remaining, expected, perDay, delta, started: today >= p.startDate };
}

function PlanCard({ p, today }: { p: Plan; today: string }) {
  const s = stats(p, today);
  const [at, setAt] = useState("");
  const [err, setErr] = useState("");
  const [confirm, setConfirm] = useState(false);
  const done = p.completedUnits >= p.totalUnits;
  const set = (n: number) => {
    const v = Math.max(0, Math.min(p.totalUnits, Math.round(n)));
    upsert("khatamPlans", { name: p.name, startDate: p.startDate, targetDate: p.targetDate, totalUnits: p.totalUnits, completedUnits: v, completedAt: v >= p.totalUnits ? new Date().toISOString() : null }, p.id);
  };
  const jump = (e: React.FormEvent) => {
    e.preventDefault();
    const n = Number(at);
    if (!Number.isInteger(n) || n < 0 || n > p.totalUnits) return setErr(`Enter a whole page number from 0 to ${p.totalUnits}.`);
    setErr(""); set(n); setAt("");
  };
  const from = p.completedUnits + 1, to = Math.min(p.totalUnits, p.completedUnits + s.perDay);

  return (
    <Card className={cx(done && "border-primary")}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold">{p.name}</h2>
          <p className="text-xs text-muted">{p.startDate} → {p.targetDate} · {p.totalUnits} pages</p>
        </div>
        <Ring size={72} stroke={7} value={p.completedUnits / p.totalUnits} label={`${Math.round((p.completedUnits / p.totalUnits) * 100)}%`} tone="gold" />
      </div>

      {done ? (
        <p className="mt-3 rounded-xl bg-primary-soft p-3 text-sm text-primary">🌙 Khatam complete — may Allah accept it from you. {p.completedAt ? `Finished ${p.completedAt.slice(0, 10)}.` : ""}</p>
      ) : (
        <dl className="mt-3 grid grid-cols-3 gap-2 text-center text-sm">
          <div className="rounded-xl bg-surface-2 p-2"><dt className="text-xs text-muted">Read</dt><dd className="font-semibold tabular-nums">{p.completedUnits}</dd></div>
          <div className="rounded-xl bg-surface-2 p-2"><dt className="text-xs text-muted">Left</dt><dd className="font-semibold tabular-nums">{s.remaining}</dd></div>
          <div className="rounded-xl bg-surface-2 p-2"><dt className="text-xs text-muted">Days left</dt><dd className="font-semibold tabular-nums">{s.daysLeft}</dd></div>
        </dl>
      )}

      {!done && (
        <>
          <p className="mt-3 text-sm">
            {!s.started ? <>Starts on {p.startDate}.</> : s.daysLeft === 0 ? <>Final day — {s.remaining} page{s.remaining === 1 ? "" : "s"} to finish.</> : <>Today's target: <strong>{s.perDay} page{s.perDay === 1 ? "" : "s"}</strong> (pages {from}–{to}).</>}
            {s.started && <span className={cx("ml-2 rounded-full px-2 py-0.5 text-xs", s.delta >= 0 ? "bg-primary-soft text-primary" : "bg-gold-soft text-gold")}>{s.delta === 0 ? "on pace" : s.delta > 0 ? `${s.delta} ahead` : `${-s.delta} behind`}</span>}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2" role="group" aria-label="Log pages read">
            {[1, 5, 10, 20].map((n) => <Button key={n} variant="soft" className="!min-h-10 !px-3" onClick={() => set(p.completedUnits + n)}>+{n}</Button>)}
            <Button variant="ghost" className="!min-h-10 !px-3" disabled={p.completedUnits === 0} onClick={() => set(p.completedUnits - 1)} aria-label="Undo one page">−1</Button>
          </div>
          <form onSubmit={jump} className="mt-2 flex gap-2" noValidate>
            <input value={at} onChange={(e) => setAt(e.target.value)} inputMode="numeric" placeholder="I'm at page…" aria-label="Set current page" className={cx(inputCls, "!min-h-10")} />
            <Button type="submit" variant="ghost" className="!min-h-10">Set</Button>
          </form>
          {err && <p role="alert" className="mt-1 text-xs text-danger">{err}</p>}
        </>
      )}

      <div className="mt-3 flex justify-end">
        {!confirm ? <button className="min-h-10 px-2 text-xs text-danger" onClick={() => setConfirm(true)}>Delete plan</button> : (
          <span className="flex items-center gap-2 text-sm">Delete “{p.name}”? <Button variant="danger" className="!min-h-9" onClick={() => remove("khatamPlans", p.id)}>Yes, delete</Button><Button variant="ghost" className="!min-h-9" onClick={() => setConfirm(false)}>Keep</Button></span>
        )}
      </div>
    </Card>
  );
}

export default function KhatamPage() {
  const mounted = useMounted();
  const now = useNow(60_000);
  const plans = useRows<Plan>("khatamPlans");
  const today = dayKey(now);
  const [name, setName] = useState("Ramadan khatam");
  const [start, setStart] = useState<string | null>(null);
  const [days, setDays] = useState("30");
  const [err, setErr] = useState("");
  const startDate = start ?? today;

  const sorted = useMemo(() => [...plans].sort((a, b) => Number(a.completedUnits >= a.totalUnits) - Number(b.completedUnits >= b.totalUnits) || b.startDate.localeCompare(a.startDate)), [plans]);
  if (!mounted) return <Skeleton className="h-96" />;

  const create = (e: React.FormEvent) => {
    e.preventDefault();
    const d = Number(days);
    if (!name.trim()) return setErr("Give your plan a name.");
    if (!Number.isInteger(d) || d < 1 || d > 730) return setErr("Days must be a whole number from 1 to 730.");
    setErr("");
    upsert("khatamPlans", { name: name.trim().slice(0, 120), startDate, targetDate: addDays(startDate, d), totalUnits: 604, completedUnits: 0 });
    setName("");
  };

  return (
    <>
      <PageHeader title="Khatam planner" arabicTitle="ختم القرآن" subtitle="Plan to finish the whole Quran (604 pages of the Madinah mushaf) by a date you choose, and see exactly what to read each day." />
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {sorted.length === 0 ? <Empty title="No khatam plan yet" body="Create one on the right — 30 days is the classic Ramadan khatam (about 20 pages a day)." /> : sorted.map((p, i) => (
            <motion.div key={p.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 5) * 0.04 }}><PlanCard p={p} today={today} /></motion.div>
          ))}
        </div>
        <Card className="h-fit">
          <h2 className="font-display mb-3 text-lg font-semibold">New plan</h2>
          <form onSubmit={create} className="space-y-3" noValidate>
            <Field label="Name"><input value={name} onChange={(e) => setName(e.target.value)} className={inputCls} maxLength={120} /></Field>
            <Field label="Start date"><input type="date" value={startDate} onChange={(e) => e.target.value && setStart(e.target.value)} className={inputCls} /></Field>
            <Field label="Finish in (days)" hint={Number(days) > 0 ? `${(604 / Number(days)).toFixed(1)} pages a day · finishes ${Number.isInteger(Number(days)) && Number(days) >= 1 && Number(days) <= 730 ? addDays(startDate, Number(days)) : "—"}` : undefined}>
              <input value={days} onChange={(e) => setDays(e.target.value)} inputMode="numeric" className={inputCls} />
            </Field>
            <div className="flex flex-wrap gap-2">{[["Ramadan · 30", "30"], ["15 days", "15"], ["60 days", "60"], ["1 year", "365"]].map(([l, v]) => <button type="button" key={v} onClick={() => setDays(v)} className={cx("min-h-9 rounded-full px-3 text-xs", days === v ? "bg-primary text-primary-ink" : "border border-line text-muted")}>{l}</button>)}</div>
            {err && <p role="alert" className="text-xs text-danger">{err}</p>}
            <Button type="submit" className="w-full">Create plan</Button>
          </form>
          <p className="mt-3 text-xs text-muted">Log what you read after each sitting. Your plan syncs across your devices.</p>
        </Card>
      </div>
    </>
  );
}
