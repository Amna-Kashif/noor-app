"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { dayKey, useMounted } from "@/client/hooks";
import { remove, upsert, useRows } from "@/client/store";
import { Button, Card, Empty, PageHeader, Skeleton, cx, inputCls } from "@/components/ui";

const PRESETS = [
  { phrase: "SubhanAllah", ar: "سُبْحَانَ ٱللَّٰهِ", target: 33 },
  { phrase: "Alhamdulillah", ar: "ٱلْحَمْدُ لِلَّٰهِ", target: 33 },
  { phrase: "Allahu Akbar", ar: "ٱللَّٰهُ أَكْبَرُ", target: 34 },
  { phrase: "La ilaha illallah", ar: "لَا إِلَٰهَ إِلَّا ٱللَّٰهُ", target: 100 },
  { phrase: "Astaghfirullah", ar: "أَسْتَغْفِرُ ٱللَّٰهَ", target: 100 },
  { phrase: "Salawat upon the Prophet ﷺ", ar: "ٱللَّٰهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ", target: 100 },
];

function click(on: boolean) {
  if (!on) return;
  try {
    const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = 660; g.gain.value = 0.04; o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.05);
    setTimeout(() => ctx.close(), 200);
  } catch { /* audio unavailable */ }
}

export default function TasbeehPage() {
  const mounted = useMounted();
  const allSessions = useRows<{ id: string; day: string; phrase: string; count: number; target?: number | null; updatedAt?: string }>("dhikrSessions");
  const sessions = useMemo(() => allSessions.filter((x) => !x.phrase.startsWith("adhkar:")), [allSessions]); // adhkar counters live in the same table
  const [idx, setIdx] = useState(0);
  const [custom, setCustom] = useState<{ phrase: string; target: number } | null>(null);
  const [count, setCount] = useState(0);
  const [sound, setSound] = useState(false);
  const [haptic, setHaptic] = useState(true);
  const [immersive, setImmersive] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [cp, setCp] = useState(""); const [ct, setCt] = useState("100"); const [ce, setCe] = useState("");
  const [pulse, setPulse] = useState(0);
  const loaded = useRef(false);

  const cur = custom ?? { ...PRESETS[idx], phrase: PRESETS[idx].phrase };
  const arabic = custom ? null : PRESETS[idx].ar;
  const storageKey = `noor:tasbeeh:${cur.phrase}`;
  // The running (unsaved) count survives reloads and offline restarts.
  useEffect(() => { setCount(Number(localStorage.getItem(storageKey) ?? 0) || 0); loaded.current = true; }, [storageKey]);
  useEffect(() => { if (loaded.current) localStorage.setItem(storageKey, String(count)); }, [count, storageKey]);

  const today = dayKey(new Date());
  const todayTotal = useMemo(() => sessions.filter((s) => s.day === today).reduce((a, s) => a + s.count, 0), [sessions, today]);
  const history = useMemo(() => [...sessions].sort((a, b) => (b.updatedAt ?? "").localeCompare(a.updatedAt ?? "")).slice(0, 15), [sessions]);
  const byDay = useMemo(() => { const m = new Map<string, number>(); sessions.forEach((s) => m.set(s.day, (m.get(s.day) ?? 0) + s.count)); return [...m].sort((a, b) => b[0].localeCompare(a[0])).slice(0, 7); }, [sessions]);

  if (!mounted) return <Skeleton className="h-96" />;
  const target = cur.target;
  const pct = Math.min(1, count / target);
  const R = 118, C = 2 * Math.PI * R;

  function tap() {
    const n = count + 1;
    setCount(n); setPulse((p) => p + 1);
    click(sound);
    if (haptic && "vibrate" in navigator) navigator.vibrate(n % target === 0 ? [40, 40, 80] : 12);
  }
  function save() {
    if (count <= 0) return;
    upsert("dhikrSessions", { day: today, phrase: cur.phrase, count, target });
    setCount(0);
  }
  function addCustom(e: React.FormEvent) {
    e.preventDefault();
    const t = Number(ct);
    if (!cp.trim()) return setCe("Enter the dhikr text.");
    if (!Number.isInteger(t) || t < 1 || t > 100000) return setCe("Target must be a whole number from 1 to 100,000.");
    setCe(""); setCustom({ phrase: cp.trim().slice(0, 200), target: t }); setCp("");
  }

  const circle = (
    <div className="relative grid place-items-center">
      <svg width="268" height="268" viewBox="0 0 268 268" className="-rotate-90" aria-hidden>
        <circle cx="134" cy="134" r={R} fill="none" stroke="var(--line)" strokeWidth="10" />
        <motion.circle cx="134" cy="134" r={R} fill="none" stroke="var(--gold)" strokeWidth="10" strokeLinecap="round" strokeDasharray={C} animate={{ strokeDashoffset: C * (1 - pct) }} transition={{ type: "spring", stiffness: 140, damping: 22 }} />
      </svg>
      <motion.button key={pulse} onClick={tap} whileTap={{ scale: 0.94 }} animate={{ scale: [1.04, 1] }} transition={{ duration: 0.18 }}
        aria-label={`Count. Current ${count} of ${target}`} className="absolute grid h-52 w-52 place-items-center rounded-full bg-primary text-primary-ink shadow-[var(--shadow)] select-none">
        <span className="font-display text-6xl font-semibold tabular-nums" aria-live="polite">{count}</span>
        <span className="-mt-8 text-xs opacity-80">of {target}</span>
      </motion.button>
    </div>
  );

  return (
    <>
      <AnimatePresence>
        {immersive && (
          <motion.div className="fixed inset-0 z-[60] grid place-items-center bg-bg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="text-center">
              {arabic && <p lang="ar" className="arabic mb-4 text-4xl text-gold">{arabic}</p>}
              {circle}
              <div className="mt-6 flex justify-center gap-3"><Button variant="ghost" onClick={save}>Save session</Button><Button variant="ghost" onClick={() => setImmersive(false)}>Exit</Button></div>
            </div>
          </motion.div>)}
      </AnimatePresence>

      <PageHeader title="Tasbeeh" arabicTitle="التسبيح" subtitle={`Today's total: ${todayTotal + count}`} action={<Button variant="ghost" onClick={() => setImmersive(true)}>Immersive mode</Button>} />
      <div className="grid gap-5 lg:grid-cols-5">
        <Card className="flex flex-col items-center gap-5 lg:col-span-3">
          <div className="flex flex-wrap justify-center gap-2" role="radiogroup" aria-label="Dhikr">
            {PRESETS.map((p, i) => (<button key={p.phrase} role="radio" aria-checked={!custom && idx === i} onClick={() => { setCustom(null); setIdx(i); }}
              className={cx("min-h-10 rounded-full px-3 text-sm", !custom && idx === i ? "bg-primary text-primary-ink" : "border border-line text-muted hover:bg-surface-2")}>{p.phrase}</button>))}
            {custom && <button role="radio" aria-checked className="min-h-10 rounded-full bg-primary px-3 text-sm text-primary-ink">{custom.phrase}</button>}
          </div>
          {arabic && <p lang="ar" className="arabic text-3xl text-gold">{arabic}</p>}
          {circle}
          <div className="flex flex-wrap justify-center gap-2">
            <Button onClick={save} disabled={count === 0}>Save session</Button>
            {!confirmReset ? <Button variant="ghost" onClick={() => count > 0 && setConfirmReset(true)} disabled={count === 0}>Reset</Button> : (
              <span className="flex items-center gap-2 rounded-xl border border-danger/40 px-3 text-sm">Discard {count}? <Button variant="danger" className="!min-h-9" onClick={() => { setCount(0); setConfirmReset(false); }}>Yes, reset</Button><Button variant="ghost" className="!min-h-9" onClick={() => setConfirmReset(false)}>Keep</Button></span>)}
            <Button variant="soft" onClick={() => setCount((c) => Math.max(0, c - 1))} disabled={count === 0} aria-label="Undo last count">Undo</Button>
          </div>
          <div className="flex gap-5 text-sm">
            <label className="flex items-center gap-2"><input type="checkbox" checked={haptic} onChange={(e) => setHaptic(e.target.checked)} className="accent-[var(--primary)]" />Haptic</label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={sound} onChange={(e) => setSound(e.target.checked)} className="accent-[var(--primary)]" />Sound</label>
          </div>
        </Card>

        <div className="space-y-5 lg:col-span-2">
          <Card><h2 className="font-display mb-2 text-lg font-semibold">Custom dhikr</h2>
            <form onSubmit={addCustom} className="space-y-2" noValidate>
              <input value={cp} onChange={(e) => setCp(e.target.value)} placeholder="Dhikr text" aria-label="Dhikr text" className={inputCls} />
              <input value={ct} onChange={(e) => setCt(e.target.value)} inputMode="numeric" aria-label="Target count" className={inputCls} />
              {ce && <p role="alert" className="text-xs text-danger">{ce}</p>}
              <Button type="submit" variant="soft" className="w-full">Use custom target</Button></form></Card>
          <Card><h2 className="font-display mb-2 text-lg font-semibold">Last 7 days</h2>
            {byDay.length === 0 ? <p className="text-sm text-muted">Save a session to see your daily totals.</p> : (
              <ul className="space-y-1.5 text-sm">{byDay.map(([d, n]) => (<li key={d} className="flex items-center gap-3"><span className="w-20 text-muted">{d.slice(5)}</span><div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-2"><div className="h-full bg-gold" style={{ width: `${Math.min(100, (n / Math.max(...byDay.map((x) => x[1]))) * 100)}%` }} /></div><span className="w-12 text-right tabular-nums">{n}</span></li>))}</ul>)}</Card>
          <Card><h2 className="font-display mb-2 text-lg font-semibold">Saved sessions</h2>
            {history.length === 0 ? <Empty title="No sessions yet" body="Count some dhikr, then press Save session." /> : (
              <ul className="divide-y divide-line text-sm">{history.map((h) => (<li key={h.id} className="flex items-center justify-between gap-2 py-2"><span><span className="font-medium">{h.phrase}</span><span className="block text-xs text-muted">{h.day}</span></span><span className="flex items-center gap-3"><span className="tabular-nums">{h.count}</span><button className="text-xs text-danger" aria-label={`Delete ${h.phrase} session`} onClick={() => remove("dhikrSessions", h.id)}>Delete</button></span></li>))}</ul>)}</Card>
        </div>
      </div>
    </>
  );
}
