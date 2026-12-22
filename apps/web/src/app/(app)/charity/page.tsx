"use client";
import { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { dayKey, useMounted, useNow } from "@/client/hooks";
import { remove, upsert, useRows } from "@/client/store";
import { Button, Card, Empty, Field, PageHeader, Skeleton, cx, inputCls } from "@/components/ui";

type Kind = "sadaqah" | "good_deed" | "volunteer" | "intention";
type Log = { id: string; day: string; kind: Kind; title: string; amount?: number | null; currency?: string | null; hours?: number | null; done: boolean };

const KINDS: { v: Kind; label: string; hint: string }[] = [
  { v: "sadaqah", label: "Sadaqah (giving)", hint: "Money or goods you gave" },
  { v: "good_deed", label: "Good deed", hint: "A kindness, big or small" },
  { v: "volunteer", label: "Volunteering", hint: "Time you gave" },
  { v: "intention", label: "Intention (plan)", hint: "Something you plan to do — tick it when done" },
];
const CURRENCIES = ["PKR", "USD", "GBP", "EUR", "SAR", "AED", "INR", "BDT", "CAD", "AUD"];
const IDEAS = ["Fed a fasting person at iftar", "Smiled and greeted someone", "Called a relative I haven't spoken to", "Removed something harmful from the path", "Helped a neighbour", "Forgave someone"];
const fmt = (n: number) => n.toLocaleString(undefined, { maximumFractionDigits: 2 });

export default function CharityPage() {
  const mounted = useMounted();
  const now = useNow(60_000);
  const logs = useRows<Log>("charityLogs");
  const today = dayKey(now);
  const [kind, setKind] = useState<Kind>("sadaqah");
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [hours, setHours] = useState("");
  const [day, setDay] = useState<string | null>(null);
  const [err, setErr] = useState("");
  useEffect(() => { const c = localStorage.getItem("noor:currency"); if (c && CURRENCIES.includes(c)) setCurrency(c); }, []);

  const month = today.slice(0, 7);
  const sorted = useMemo(() => [...logs].sort((a, b) => b.day.localeCompare(a.day)), [logs]);
  const stats = useMemo(() => {
    const m = logs.filter((l) => l.day.startsWith(month) && l.done);
    const totals = new Map<string, number>();
    m.filter((l) => l.kind === "sadaqah" && l.amount).forEach((l) => totals.set(l.currency ?? "—", (totals.get(l.currency ?? "—") ?? 0) + (l.amount ?? 0)));
    const hrs = m.filter((l) => l.kind === "volunteer").reduce((a, l) => a + (l.hours ?? 0), 0);
    const doneDays = new Set(logs.filter((l) => l.done).map((l) => l.day));
    let streak = 0; const d = new Date(today + "T12:00:00");
    if (!doneDays.has(today)) d.setDate(d.getDate() - 1);
    while (doneDays.has(dayKey(d)) && streak < 3650) { streak++; d.setDate(d.getDate() - 1); }
    return { count: m.length, totals: [...totals], hrs, streak, planned: logs.filter((l) => !l.done).length };
  }, [logs, month, today]);

  if (!mounted) return <Skeleton className="h-96" />;
  const selected = day ?? today;

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    const t = title.trim();
    if (!t) return setErr("Describe what you gave or did.");
    const data: Record<string, unknown> = { day: selected, kind, title: t.slice(0, 200), done: kind !== "intention" };
    if (kind === "sadaqah" && amount.trim()) {
      const a = Number(amount);
      if (!Number.isFinite(a) || a < 0) return setErr("Amount must be a number, 0 or more.");
      data.amount = a; data.currency = currency; localStorage.setItem("noor:currency", currency);
    }
    if (kind === "volunteer" && hours.trim()) {
      const h = Number(hours);
      if (!Number.isFinite(h) || h < 0 || h > 24) return setErr("Hours must be between 0 and 24.");
      data.hours = h;
    }
    setErr(""); upsert("charityLogs", data); setTitle(""); setAmount(""); setHours("");
  };
  const toggle = (l: Log) => upsert("charityLogs", { day: l.day, kind: l.kind, title: l.title, amount: l.amount ?? null, currency: l.currency ?? null, hours: l.hours ?? null, done: !l.done }, l.id);

  return (
    <>
      <PageHeader title="Charity & good deeds" arabicTitle="الصدقة" subtitle="Record what you give and do — the Prophet ﷺ was most generous in Ramadan. A private record between you and Allah." />
      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card><p className="text-xs text-muted">Good deeds this month</p><p className="font-display text-2xl font-semibold tabular-nums">{stats.count}</p></Card>
        <Card><p className="text-xs text-muted">Given this month</p>{stats.totals.length === 0 ? <p className="font-display text-2xl font-semibold">—</p> : stats.totals.map(([c, a]) => <p key={c} className="font-display text-lg font-semibold tabular-nums">{fmt(a)} <span className="text-sm text-muted">{c}</span></p>)}</Card>
        <Card><p className="text-xs text-muted">Volunteer hours</p><p className="font-display text-2xl font-semibold tabular-nums">{fmt(stats.hrs)}</p></Card>
        <Card><p className="text-xs text-muted">Daily streak</p><p className="font-display text-2xl font-semibold tabular-nums">🔥 {stats.streak}</p></Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="h-fit lg:order-2">
          <h2 className="font-display mb-3 text-lg font-semibold">Add</h2>
          <form onSubmit={add} className="space-y-3" noValidate>
            <Field label="Type" hint={KINDS.find((k) => k.v === kind)!.hint}>
              <select value={kind} onChange={(e) => setKind(e.target.value as Kind)} className={inputCls}>{KINDS.map((k) => <option key={k.v} value={k.v}>{k.label}</option>)}</select>
            </Field>
            <Field label="What?"><input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} className={inputCls} placeholder={kind === "sadaqah" ? "e.g. Food for a family" : "e.g. Helped a neighbour"} /></Field>
            {kind === "sadaqah" && (
              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2"><Field label="Amount (optional)"><input value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" className={inputCls} /></Field></div>
                <Field label="Currency"><select value={currency} onChange={(e) => setCurrency(e.target.value)} className={inputCls}>{CURRENCIES.map((c) => <option key={c}>{c}</option>)}</select></Field>
              </div>
            )}
            {kind === "volunteer" && <Field label="Hours (optional)"><input value={hours} onChange={(e) => setHours(e.target.value)} inputMode="decimal" className={inputCls} /></Field>}
            <Field label="Date"><input type="date" max={today} value={selected} onChange={(e) => e.target.value && setDay(e.target.value)} className={inputCls} /></Field>
            {err && <p role="alert" className="text-xs text-danger">{err}</p>}
            <Button type="submit" className="w-full">Save</Button>
          </form>
          <p className="mt-4 mb-2 text-xs font-medium text-muted">Ideas</p>
          <div className="flex flex-wrap gap-2">{IDEAS.map((i) => <button key={i} type="button" onClick={() => { setKind("good_deed"); setTitle(i); }} className="min-h-9 rounded-full border border-line px-3 text-xs text-muted hover:bg-surface-2">{i}</button>)}</div>
        </Card>

        <div className="space-y-3 lg:col-span-2 lg:order-1">
          {stats.planned > 0 && <p className="text-sm text-muted">{stats.planned} planned intention{stats.planned === 1 ? "" : "s"} waiting — tick them when done.</p>}
          {sorted.length === 0 ? <Empty title="Nothing recorded yet" body="Add your first sadaqah or good deed. Even a smile is charity." /> : sorted.slice(0, 100).map((l) => (
            <motion.div key={l.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <Card className={cx("flex items-center gap-3 !p-4", !l.done && "border-dashed")}>
                <input type="checkbox" checked={l.done} onChange={() => toggle(l)} aria-label={`${l.title} — done`} className="h-6 w-6 shrink-0 accent-[var(--primary)]" />
                <div className="min-w-0 flex-1">
                  <p className={cx("font-medium", !l.done && "text-muted")}>{l.title}</p>
                  <p className="text-xs text-muted">{l.day} · {KINDS.find((k) => k.v === l.kind)?.label}{l.amount ? ` · ${fmt(l.amount)} ${l.currency ?? ""}` : ""}{l.hours ? ` · ${fmt(l.hours)} h` : ""}{!l.done ? " · planned" : ""}</p>
                </div>
                <button className="min-h-10 px-2 text-xs text-danger" aria-label={`Delete ${l.title}`} onClick={() => remove("charityLogs", l.id)}>Delete</button>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </>
  );
}
