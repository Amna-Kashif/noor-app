"use client";
import { useMemo, useState } from "react";
import { Reorder, AnimatePresence, motion } from "motion/react";
import { dayKey, useMounted, useNow } from "@/client/hooks";
import { remove, rowsOf, upsert, useRows } from "@/client/store";
import { Button, Card, Empty, PageHeader, Ring, Skeleton, cx, inputCls } from "@/components/ui";

const CATS = ["general", "prayer", "quran", "dhikr", "charity", "family", "health"] as const;
const PRESETS: Record<string, { label: string; tasks: [string, string][] }> = {
  daily: { label: "Daily Ramadan checklist", tasks: [["Pray the five daily prayers", "prayer"], ["Read Quran", "quran"], ["Morning & evening adhkar", "dhikr"], ["Give something in charity", "charity"], ["Make dua before iftar", "dhikr"], ["Taraweeh / night prayer", "prayer"]] },
  lastTen: { label: "Last ten nights", tasks: [["Night prayer (qiyam)", "prayer"], ["Recite 'Allahumma innaka ʿafuwwun tuhibbul-ʿafwa faʿfu ʿanni'", "dhikr"], ["Extra Quran recitation", "quran"], ["Seek forgiveness (istighfar)", "dhikr"], ["Charity tonight", "charity"]] },
  eid: { label: "Eid preparation", tasks: [["Pay Zakat al-Fitr before the Eid prayer", "charity"], ["Prepare Eid clothes", "family"], ["Plan Eid prayer time & place", "prayer"], ["Prepare Eid meal / sweets", "family"], ["Call or visit relatives", "family"]] },
};

type Task = { id: string; day: string; title: string; category: string; done: boolean; position: number; dueTime?: string | null };

export default function PlannerPage() {
  const mounted = useMounted();
  const now = useNow(60_000);
  const all = useRows<Task & { updatedAt?: string }>("plannerTasks");
  const journals = useRows("dailyJournals");
  const [day, setDay] = useState<string | null>(null);
  const [title, setTitle] = useState(""); const [cat, setCat] = useState<string>("general"); const [due, setDue] = useState("");
  const [editing, setEditing] = useState<string | null>(null); const [editText, setEditText] = useState("");
  const [err, setErr] = useState("");
  const selected = day ?? dayKey(now);

  const tasks = useMemo(() => all.filter((t) => t.day === selected).sort((a, b) => a.position - b.position), [all, selected]);
  const week = useMemo(() => {
    const base = new Date(selected + "T12:00:00");
    return Array.from({ length: 7 }, (_, i) => { const d = new Date(base); d.setDate(base.getDate() - 6 + i); const k = dayKey(d); const t = all.filter((x) => x.day === k);
      return { k, d, total: t.length, done: t.filter((x) => x.done).length }; });
  }, [all, selected]);
  const journal = journals.find((j) => j.day === selected);

  if (!mounted) return <Skeleton className="h-96" />;
  const done = tasks.filter((t) => t.done).length;
  const nextPos = () => (tasks.length ? Math.max(...tasks.map((t) => t.position)) + 1 : 0);

  function add(e: React.FormEvent) {
    e.preventDefault();
    const t = title.trim();
    if (!t) { setErr("Give the task a name."); return; }
    if (t.length > 200) { setErr("Keep it under 200 characters."); return; }
    setErr(""); upsert("plannerTasks", { day: selected, title: t, category: cat, done: false, position: nextPos(), dueTime: due || null, recurrence: "none" });
    setTitle(""); setDue("");
  }
  function addPreset(k: string) {
    const existing = new Set(tasks.map((t) => t.title));
    let p = nextPos();
    for (const [t, c] of PRESETS[k].tasks) if (!existing.has(t)) upsert("plannerTasks", { day: selected, title: t, category: c, done: false, position: p++, recurrence: "none" });
  }
  function onReorder(next: Task[]) {
    next.forEach((t, i) => { if (t.position !== i) upsert("plannerTasks", { position: i }, t.id); });
  }
  function saveEdit(id: string) {
    const t = editText.trim();
    if (!t || t.length > 200) { setErr("Task name must be 1–200 characters."); return; }
    const row = rowsOf("plannerTasks").find((r) => r.id === id); if (!row) return;
    upsert("plannerTasks", { title: t }, id); setEditing(null); setErr("");
  }

  return (
    <>
      <PageHeader title="Ramadan planner" arabicTitle="المخطط" subtitle="Plan your worship, track habits and keep a private journal." />
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <Card>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <label className="text-sm font-medium">Day <input type="date" value={selected} onChange={(e) => e.target.value && setDay(e.target.value)} className="ml-2 min-h-10 rounded-lg border border-line bg-bg px-2" /></label>
              <p className="text-sm text-muted">{done} of {tasks.length} done</p>
            </div>
            <form onSubmit={add} className="mb-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-[1fr_auto_auto_auto]" noValidate>
              <input value={title} onChange={(e) => setTitle(e.target.value)} aria-label="New task" placeholder="Add a task…" className={cx(inputCls, "sm:col-span-2 xl:col-span-1")} maxLength={200} />
              <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Category" className={cx(inputCls, "xl:w-32")}>{CATS.map((c) => <option key={c}>{c}</option>)}</select>
              <input type="time" value={due} onChange={(e) => setDue(e.target.value)} aria-label="Time (optional)" className={cx(inputCls, "xl:w-32")} />
              <Button type="submit" className="sm:col-span-2 xl:col-span-1">Add</Button>
            </form>
            {err && <p role="alert" className="mb-2 text-sm text-danger">{err}</p>}

            {tasks.length === 0 ? (
              <Empty title="A clear day" body="Add your first task, or start from a ready-made Ramadan checklist." action={<Button variant="soft" onClick={() => addPreset("daily")}>Add daily checklist</Button>} />
            ) : (
              <Reorder.Group axis="y" values={tasks} onReorder={onReorder} className="space-y-2">
                <AnimatePresence initial={false}>
                  {tasks.map((t) => (
                    <Reorder.Item key={t.id} value={t} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} whileDrag={{ scale: 1.02, boxShadow: "0 12px 28px rgb(0 0 0 / 0.18)" }}
                      className="flex cursor-grab items-center gap-3 rounded-xl border border-line bg-surface px-3 py-2 active:cursor-grabbing">
                      <input type="checkbox" checked={t.done} aria-label={`Complete ${t.title}`} className="h-5 w-5 shrink-0 accent-[var(--primary)]" onChange={(e) => upsert("plannerTasks", { done: e.target.checked }, t.id)} />
                      <div className="min-w-0 flex-1">
                        {editing === t.id ? (
                          <input autoFocus value={editText} onChange={(e) => setEditText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") saveEdit(t.id); if (e.key === "Escape") setEditing(null); }} onBlur={() => saveEdit(t.id)} className={cx(inputCls, "!min-h-9")} aria-label="Edit task" />
                        ) : (
                          <p className={cx("truncate", t.done && "text-muted line-through")}>{t.title}</p>)}
                        <p className="text-xs text-muted">{t.category}{t.dueTime ? ` · ${t.dueTime}` : ""}</p>
                      </div>
                      <button onClick={() => { setEditing(t.id); setEditText(t.title); }} className="min-h-9 rounded-lg px-2 text-xs text-muted hover:bg-surface-2" aria-label={`Edit ${t.title}`}>Edit</button>
                      <button onClick={() => remove("plannerTasks", t.id)} className="min-h-9 rounded-lg px-2 text-xs text-danger hover:bg-surface-2" aria-label={`Delete ${t.title}`}>Delete</button>
                    </Reorder.Item>))}
                </AnimatePresence>
              </Reorder.Group>)}
            <p className="mt-3 text-xs text-muted">Drag tasks to reorder. Keyboard users can use Edit/Delete; order is saved automatically.</p>
          </Card>

          <Card>
            <h2 className="font-display mb-1 text-lg font-semibold">Journal & intentions</h2>
            <p className="mb-2 text-sm text-muted">What do you hope for today? What are you grateful for? Only you can read this.</p>
            <textarea key={selected} defaultValue={(journal?.body as string) ?? ""} rows={5} maxLength={20000} className="w-full rounded-xl border border-line bg-bg p-3" placeholder="Bismillah…"
              onBlur={(e) => { const v = e.target.value; if (v !== ((journal?.body as string) ?? "")) upsert("dailyJournals", { day: selected, body: v }, journal?.id); }} />
          </Card>
        </div>

        <div className="space-y-5">
          <Card className="flex items-center gap-5"><Ring value={tasks.length ? done / tasks.length : 0} label={`${done}/${tasks.length}`} sub="today" size={96} /><p className="text-sm text-muted">{tasks.length && done === tasks.length ? "All done — may Allah accept it. 🌙" : "Small, consistent deeds are beloved."}</p></Card>
          <Card><h2 className="font-display mb-3 text-lg font-semibold">This week</h2>
            <ul className="flex items-end justify-between gap-1" aria-label="Weekly completion">
              {week.map((w) => (<li key={w.k} className="flex flex-1 flex-col items-center gap-1">
                <div className="flex h-20 w-full items-end overflow-hidden rounded-lg bg-surface-2"><motion.div className="w-full bg-primary" initial={{ height: 0 }} animate={{ height: w.total ? `${(w.done / w.total) * 100}%` : 0 }} transition={{ duration: 0.6 }} title={`${w.done}/${w.total}`} /></div>
                <button onClick={() => setDay(w.k)} className={cx("min-h-9 min-w-6 text-[11px]", w.k === selected ? "font-bold text-primary" : "text-muted")}>{w.d.toLocaleDateString(undefined, { weekday: "narrow" })}</button></li>))}
            </ul></Card>
          <Card><h2 className="font-display mb-3 text-lg font-semibold">Quick-add checklists</h2>
            <div className="flex flex-col gap-2">{Object.entries(PRESETS).map(([k, p]) => <Button key={k} variant="ghost" onClick={() => addPreset(k)}>{p.label}</Button>)}</div></Card>
        </div>
      </div>
    </>
  );
}
