"use client";
import Link from "next/link";
import { OccasionStrip } from "@/components/occasions/OccasionStrip";
import { useMemo, useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { dayKey, useMounted, useNow } from "@/client/hooks";
import { useSettings } from "@/client/settings";
import { remove, rowsOf, upsert, useRows } from "@/client/store";
import { shareCard } from "@/client/share";
import { DraftNote, LangSwitch } from "@/components/LangSwitch";
import { Button, Card, Empty, Field, PageHeader, Skeleton, cx, inputCls, rise, stagger } from "@/components/ui";
import { SourceList, TypeDot, TypeLegend, TypeTag } from "@/components/calendar/TypeTag";
import { hijriMonthGrid, upcomingHijriEvents, type MonthGrid } from "@/components/calendar/hijri-grid";
import { toggleReminder, useReminders } from "@/components/calendar/reminders";
import { hijriOf } from "@/lib/hijri";
import { pick, useT, type TKey } from "@/i18n";
import { EVERY_MONTH, MONTHS, MOON_SIGHTING, eventsOn, monthByNumber, sourceLabel, type CalendarEvent, type HijriMonth } from "@/content/months";

type Goal = { id: string; title: string; frequency: string; target: number; unit: string; active: boolean; position: number; presetKey?: string | null };
type Log = { id: string; goalId: string; day: string; count: number };

const fmtDate = (d: Date, opts: Intl.DateTimeFormatOptions) => d.toLocaleDateString("en-GB", opts);
const goalKey = (m: number) => `hijri-month:${m}`;

export default function IslamicCalendarPage() {
  const now = useNow(60_000);
  // useNow returns the epoch until its first effect runs — wait for the real clock.
  const mounted = useMounted() && now.getTime() > 0;
  const { t, lang } = useT();
  const adj = useSettings().hijriAdjustment ?? 0;
  const today = useMemo(() => (mounted ? hijriOf(now, adj) : null), [mounted, now, adj]);
  const [sel, setSel] = useState<{ month: number; year: number } | null>(null);
  const month = sel?.month ?? today?.month ?? 1;
  const year = sel?.year ?? today?.year ?? 1448;

  const grid = useMemo<MonthGrid | null>(() => {
    if (!mounted) return null;
    try { return hijriMonthGrid(year, month, now, adj); } catch { return null; }
  }, [mounted, year, month, now, adj]);
  const upcoming = useMemo(() => (mounted ? upcomingHijriEvents(now, adj, 8) : []), [mounted, now, adj]);

  if (!mounted || !today) return <div className="space-y-4"><Skeleton className="h-28" /><Skeleton className="h-12" /><Skeleton className="h-96" /></div>;
  const m = monthByNumber(month);
  const choose = (n: number, y = year) => setSel({ month: n, year: y });

  return (
    <>
      <PageHeader title={t("islamicCalendar.title")} arabicTitle="التقويم الهجري" subtitle={t("islamicCalendar.subtitle")} action={<LangSwitch />} />
      {lang !== "en" && <DraftNote className="mb-4" />}

      <motion.div variants={stagger} initial="hidden" animate="show" className="grid gap-4 lg:grid-cols-3">
        <motion.div variants={rise} className="lg:col-span-1"><TodayCard now={now} adj={adj} /></motion.div>
        <motion.div variants={rise} className="lg:col-span-2"><MoonCard adj={adj} /></motion.div>
      </motion.div>

      <div className="mt-4"><OccasionStrip limit={4} /></div>

      <ReminderBanner now={now} adj={adj} />

      <section aria-labelledby="month-picker" className="mt-6 min-w-0">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 id="month-picker" className="font-display text-lg font-semibold">{t("islamicCalendar.chooseMonth")}</h2>
          <div className="flex items-center gap-1">
            <Button variant="ghost" className="min-w-11 px-3" aria-label={t("islamicCalendar.prevYear")} onClick={() => choose(month, year - 1)}>‹</Button>
            <span className="min-w-24 text-center text-sm font-semibold tabular-nums">{t("islamicCalendar.yearAH", { year })}</span>
            <Button variant="ghost" className="min-w-11 px-3" aria-label={t("islamicCalendar.nextYear")} onClick={() => choose(month, year + 1)}>›</Button>
            {year !== today.year && <Button variant="soft" onClick={() => choose(month, today.year)}>{t("islamicCalendar.thisYear")}</Button>}
          </div>
        </div>
        <MonthChips selected={month} current={year === today.year ? today.month : null} onSelect={(n) => choose(n)} />
      </section>

      <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        {grid ? <MonthGridCard grid={grid} m={m} now={now} /> : <Card role="alert" className="text-sm text-danger">{t("islamicCalendar.error")}</Card>}
        <div className="space-y-5">
          <UpcomingCard items={upcoming} />
          <ShareCard m={m} />
        </div>
      </div>

      <GoalsCard m={m} grid={grid} now={now} />
      <Overview onPick={(n) => { choose(n); if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" }); }} />
      <p className="mt-6 text-xs text-muted">{t("islamicCalendar.sourcesFooter")}</p>
    </>
  );
}

function TodayCard({ now, adj }: { now: Date; adj: number }) {
  const { t } = useT();
  const h = hijriOf(now, adj);
  const m = monthByNumber(h.month);
  let length = 30;
  try { length = hijriMonthGrid(h.year, h.month, now, adj).length; } catch { /* keep 30 */ }
  return (
    <Card className="relative h-full overflow-hidden">
      <p className="text-xs font-semibold uppercase tracking-wide text-gold">{t("islamicCalendar.todayHijri")}</p>
      <p lang="ar" className="arabic mt-2 text-2xl leading-none text-gold">{m.arabic}</p>
      <p className="font-display mt-1 text-3xl font-semibold tabular-nums">{t("islamicCalendar.hijriDate", { day: h.day, month: m.name, year: h.year })}</p>
      <p className="mt-1 text-sm text-muted">{fmtDate(now, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
        <span className="rounded-full bg-surface-2 px-2.5 py-1">{t("islamicCalendar.dayOfMonth", { day: h.day, length })}</span>
        {m.sacred && <span className="rounded-full bg-gold-soft px-2.5 py-1 font-semibold">{t("islamicCalendar.sacred")}</span>}
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-line" aria-hidden>
        <motion.div className="h-full rounded-full bg-primary" initial={{ width: 0 }} animate={{ width: `${(h.day / length) * 100}%` }} transition={{ duration: 0.8 }} />
      </div>
    </Card>
  );
}

function MoonCard({ adj }: { adj: number }) {
  const { t, lang } = useT();
  return (
    <Card className="h-full border-gold/60 bg-gold-soft/30">
      <h2 className="font-display text-lg font-semibold">🌙 {pick(MOON_SIGHTING.title, lang)}</h2>
      <p className="mt-2 text-sm leading-relaxed">{pick(MOON_SIGHTING.text, lang)}</p>
      <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
        <Link href="/settings" className="inline-flex min-h-11 items-center rounded-xl bg-primary px-4 font-semibold text-primary-ink hover:brightness-110">{t("islamicCalendar.adjustInSettings")}</Link>
        <span className="text-xs text-muted">{adj ? t("islamicCalendar.adjustment", { n: adj > 0 ? `+${adj}` : adj }) : t("islamicCalendar.noAdjustment")}</span>
      </div>
      <SourceList sources={MOON_SIGHTING.sources} />
    </Card>
  );
}

function ReminderBanner({ now, adj }: { now: Date; adj: number }) {
  const { t, lang } = useT();
  const reminders = useReminders();
  const soon = useMemo(() => upcomingHijriEvents(now, adj, 20, 8).filter((u) => reminders.includes(u.event.id) && u.inDays <= 7), [now, adj, reminders]);
  if (!soon.length) return null;
  return (
    <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} role="status" className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl border border-primary/40 bg-primary-soft px-4 py-3 text-sm">
      <span className="rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold text-primary-ink">{t("islamicCalendar.comingUp")}</span>
      {soon.map((u) => <span key={u.event.id} className="font-medium">{pick(u.event.title, lang)} · {whenLabel(u.inDays, t)}</span>)}
    </motion.div>
  );
}

function whenLabel(n: number, t: (k: TKey, v?: Record<string, string | number>) => string) {
  return n === 0 ? t("islamicCalendar.today") : n === 1 ? t("islamicCalendar.tomorrow") : t("islamicCalendar.inDays", { n });
}

function MonthChips({ selected, current, onSelect }: { selected: number; current: number | null; onSelect: (n: number) => void }) {
  const { t } = useT();
  return (
    <div role="radiogroup" aria-label={t("islamicCalendar.chooseMonth")} className="-mx-1 flex snap-x gap-2 overflow-x-auto px-1 pb-2 sm:flex-wrap sm:overflow-visible">
      {MONTHS.map((mo) => {
        const on = mo.n === selected;
        return (
          <button key={mo.n} type="button" role="radio" aria-checked={on} onClick={() => onSelect(mo.n)}
            className={cx("relative min-h-11 shrink-0 snap-start rounded-full px-4 text-sm font-medium transition-colors", on ? "text-primary-ink" : "border border-line text-muted hover:bg-surface-2 hover:text-ink")}>
            {on && <motion.span layoutId="hijri-chip" className="absolute inset-0 rounded-full bg-primary" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
            <span className="relative flex items-center gap-1.5">
              <span className="tabular-nums opacity-70">{mo.n}</span>{mo.name}
              {mo.sacred && <span aria-hidden className={on ? "text-primary-ink" : "text-gold"}>✦</span>}
              {current === mo.n && <span className={cx("h-1.5 w-1.5 rounded-full", on ? "bg-primary-ink" : "bg-gold")} aria-label={t("islamicCalendar.todayBadge")} />}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function MonthGridCard({ grid, m, now }: { grid: MonthGrid; m: HijriMonth; now: Date }) {
  const { t, lang } = useT();
  const reduce = useReducedMotion();
  const todayKey = dayKey(now);
  const [picked, setPicked] = useState<number | null>(null);
  const lead = grid.days[0].date.getDay();
  const last = grid.days[grid.days.length - 1].date;
  const bidApplies = m.n !== 12; // 13 Dhu al-Hijjah is a day of tashriq
  const evs = (d: number): CalendarEvent[] => eventsOn(m.n, d).filter((e) => d <= Math.min(e.toDay ?? e.day, grid.length));
  const detail = picked ? evs(picked) : [];
  const pickedDate = picked ? grid.days[picked - 1]?.date : null;

  return (
    <Card>
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-xl font-semibold">{t("islamicCalendar.monthGrid", { month: m.name, year: grid.year })} <span lang="ar" className="arabic ms-1 text-gold">{m.arabic}</span></h2>
        <p className="text-xs text-muted">{t("islamicCalendar.monthRange", { from: fmtDate(grid.days[0].date, { day: "numeric", month: "short" }), to: fmtDate(last, { day: "numeric", month: "short", year: "numeric" }), n: grid.length })}</p>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={`${grid.year}-${grid.month}`} initial={reduce ? false : { opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={reduce ? undefined : { opacity: 0, x: -12 }} transition={{ duration: 0.25 }}>
          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold uppercase tracking-wide text-muted" aria-hidden>
            {[0, 1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="py-1">{t(`islamicCalendar.wd${i}` as TKey)}</div>)}
          </div>
          <ul className="grid grid-cols-7 gap-1" aria-label={t("islamicCalendar.monthGrid", { month: m.name, year: grid.year })}>
            {Array.from({ length: lead }, (_, i) => <li key={`b${i}`} aria-hidden />)}
            {grid.days.map(({ day, date }) => {
              const isToday = dayKey(date) === todayKey;
              const e = evs(day);
              const bid = bidApplies && day >= 13 && day <= 15;
              const label = `${t("islamicCalendar.dayLabel", { day, month: m.name, date: fmtDate(date, { weekday: "long", day: "numeric", month: "long" }) })}${isToday ? ` — ${t("islamicCalendar.todayBadge")}` : ""}${e.length ? ` — ${e.map((x) => pick(x.title, lang)).join(", ")}` : ""}`;
              return (
                <li key={day}>
                  <button type="button" onClick={() => setPicked(picked === day ? null : day)} aria-pressed={picked === day} aria-label={label}
                    className={cx("relative flex aspect-square w-full min-h-11 flex-col items-center justify-center rounded-xl border text-sm transition-colors",
                      isToday ? "border-gold bg-gold-soft font-semibold" : e.length ? "border-primary/30 bg-primary-soft/40" : "border-transparent hover:bg-surface-2",
                      picked === day && "ring-2 ring-primary")}>
                    <span className="font-display text-base leading-none tabular-nums sm:text-lg">{day}</span>
                    <span className="mt-0.5 text-[10px] leading-none text-muted tabular-nums">{date.getDate()}{date.getDate() === 1 || day === 1 ? ` ${fmtDate(date, { month: "short" })}` : ""}</span>
                    <span className="absolute bottom-1 flex gap-0.5">{e.slice(0, 3).map((x) => <TypeDot key={x.id} type={x.type} />)}{bid && !e.length && <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-line" />}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </motion.div>
      </AnimatePresence>
      <div className="mt-4 border-t border-line pt-3" aria-live="polite">
        {!picked && <p className="text-sm text-muted">{t("islamicCalendar.tapDay")}</p>}
        {picked && (
          <div>
            <p className="font-medium">{t("islamicCalendar.onThisDay", { day: picked, month: m.name })}{pickedDate && <span className="text-muted"> · {fmtDate(pickedDate, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</span>}</p>
            {detail.length === 0 && !(bidApplies && picked >= 13 && picked <= 15) && <p className="mt-1 text-sm text-muted">{t("islamicCalendar.noEventsDay")}</p>}
            <ul className="mt-2 space-y-2">
              {detail.map((e) => <li key={e.id} className="flex flex-wrap items-center gap-2 text-sm"><TypeTag type={e.type} />{pick(e.title, lang)}</li>)}
              {bidApplies && picked >= 13 && picked <= 15 && <li className="flex flex-wrap items-center gap-2 text-sm"><TypeTag type="established" />{t("islamicCalendar.bidNote")} <span className="text-xs text-muted">({EVERY_MONTH.find((x) => x.id === "all-bid")!.sources.map((s) => sourceLabel(s, lang)).slice(0, 1).join("")})</span></li>}
            </ul>
            <Link href={`/monthly-guidance?month=${m.n}`} className="mt-2 inline-flex min-h-11 items-center text-sm font-medium text-primary">{t("islamicCalendar.openGuidance")} →</Link>
          </div>
        )}
      </div>
      <div className="mt-3"><TypeLegend compact /></div>
    </Card>
  );
}

function UpcomingCard({ items }: { items: ReturnType<typeof upcomingHijriEvents> }) {
  const { t, lang } = useT();
  const reminders = useReminders();
  return (
    <Card>
      <h2 className="font-display text-lg font-semibold">{t("islamicCalendar.upcoming")}</h2>
      <p className="mb-3 text-xs text-muted">{t("islamicCalendar.upcomingHint")}</p>
      {items.length === 0 && <p className="text-sm text-muted">{t("islamicCalendar.noUpcoming")}</p>}
      <motion.ul variants={stagger} initial="hidden" animate="show" className="divide-y divide-line">
        {items.map((u) => {
          const on = reminders.includes(u.event.id);
          const name = pick(u.event.title, lang);
          const mo = monthByNumber(u.event.month);
          return (
            <motion.li variants={rise} key={`${u.event.id}-${u.hijriYear}`} className="flex items-center gap-3 py-2.5">
              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-surface-2 text-center leading-tight">
                <span className="font-display text-lg font-semibold tabular-nums">{u.inDays}</span>
                <span className="sr-only">{whenLabel(u.inDays, t)}</span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{name}</p>
                <p className="flex flex-wrap items-center gap-x-2 text-xs text-muted">
                  <TypeTag type={u.event.type} className="!px-1.5 !text-[10px]" />
                  <span>{u.event.day} {mo.name}</span>
                  <span>· {fmtDate(u.date, { weekday: "short", day: "numeric", month: "short" })}</span>
                  <span aria-hidden>· {whenLabel(u.inDays, t)}</span>
                </p>
              </div>
              <button type="button" onClick={() => toggleReminder(u.event.id)} aria-pressed={on} aria-label={t("islamicCalendar.remindLabel", { name })} title={on ? t("islamicCalendar.reminderOn") : t("islamicCalendar.remind")}
                className={cx("grid min-h-11 min-w-11 place-items-center rounded-xl text-lg", on ? "bg-primary-soft text-primary" : "text-muted hover:bg-surface-2")}>
                {on ? "🔔" : "🔕"}
              </button>
            </motion.li>
          );
        })}
      </motion.ul>
      <p className="mt-3 text-xs text-muted">{t("islamicCalendar.reminderNote")}</p>
    </Card>
  );
}

function ShareCard({ m }: { m: HijriMonth }) {
  const { t, lang } = useT();
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const key = m.entries.filter((e) => e.key && e.type === "established").slice(0, 3);
  async function share() {
    setBusy(true); setMsg(t("islamicCalendar.shareWorking"));
    try {
      const lines = key.length ? key.map((e) => `• ${pick(e.title, lang)}`) : [pick(m.noSpecificVirtue ?? m.summary, lang)];
      const refs = Array.from(new Set(key.flatMap((e) => e.sources.flatMap((s) =>
        s.kind === "quran" ? [sourceLabel(s, lang)] : s.kind === "hadith" ? [sourceLabel({ kind: "hadith", collection: s.collection, number: s.number }, lang)] : [])))).slice(0, 5).join("; ");
      const r = await shareCard({ title: `${m.name} · ${m.arabic}`, lines: [pick(m.summary, lang), ...lines], reference: t("islamicCalendar.shareRef", { refs: refs || "—" }), footer: "Noor · Islamic Calendar" }, `noor-${m.id}`);
      setMsg(r === "shared" ? t("islamicCalendar.shared") : r === "downloaded" ? t("islamicCalendar.downloaded") : "");
    } catch { setMsg(t("islamicCalendar.shareFailed")); }
    setBusy(false);
  }
  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-display text-lg font-semibold">{m.name}</p>
          <p className="text-sm text-muted">{pick(m.summary, lang)}</p>
        </div>
        <Button variant="soft" onClick={share} disabled={busy}>{t("islamicCalendar.shareMonth")}</Button>
      </div>
      {msg && <p role="status" className="mt-2 text-xs text-muted">{msg}</p>}
    </Card>
  );
}

function GoalsCard({ m, grid, now }: { m: HijriMonth; grid: MonthGrid | null; now: Date }) {
  const { t, lang } = useT();
  const goals = useRows<Goal>("habitGoals");
  const logs = useRows<Log>("habitLogs");
  const [title, setTitle] = useState("");
  const [target, setTarget] = useState("4");
  const [err, setErr] = useState<{ title?: string; target?: string }>({});
  const [msg, setMsg] = useState("");
  const mine = goals.filter((g) => g.presetKey === goalKey(m.n) && g.active !== false).sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
  const from = grid ? dayKey(grid.days[0].date) : "";
  const to = grid ? dayKey(grid.days[grid.days.length - 1].date) : "";
  const todayKey = dayKey(now);
  const isCurrent = !!grid && todayKey >= from && todayKey <= to;
  const done = (id: string) => logs.filter((l) => l.goalId === id && l.day >= from && l.day <= to).reduce((n, l) => n + (Number(l.count) || 0), 0);

  function add(name: string, tgt: number) {
    upsert("habitGoals", { title: name.slice(0, 160), frequency: "monthly", target: tgt, unit: "times", active: true, position: mine.length, presetKey: goalKey(m.n) });
    setMsg(t("islamicCalendar.goalAdded"));
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    const n = Number(target);
    const next = { title: title.trim() ? undefined : t("islamicCalendar.errTitle"), target: Number.isInteger(n) && n >= 1 && n <= 100 ? undefined : t("islamicCalendar.errTarget") };
    setErr(next);
    if (next.title || next.target) return;
    add(title.trim(), n); setTitle("");
  }
  function log(g: Goal, delta: 1 | -1) {
    const ex = rowsOf("habitLogs").find((l) => l.goalId === g.id && l.day === todayKey) as Log | undefined;
    const count = Math.max(0, (Number(ex?.count) || 0) + delta);
    if (ex && count === 0) remove("habitLogs", ex.id);
    else if (count > 0) upsert("habitLogs", { goalId: g.id, day: todayKey, count }, ex?.id);
  }

  return (
    <Card className="mt-6">
      <h2 className="font-display text-lg font-semibold">{t("islamicCalendar.goalsTitle", { month: m.name })}</h2>
      <p className="mb-4 text-xs text-muted">{t("islamicCalendar.goalsHint")}</p>
      <div className="grid gap-5 lg:grid-cols-2">
        <div>
          {mine.length === 0 ? <Empty title={t("islamicCalendar.goalsEmpty")} body={t("islamicCalendar.goalsEmptyBody")} /> : (
            <ul className="space-y-2">
              <AnimatePresence initial={false}>
                {mine.map((g) => {
                  const d = done(g.id); const tg = Number(g.target) || 1; const pct = Math.min(1, d / tg);
                  return (
                    <motion.li key={g.id} layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -10 }} className="rounded-xl border border-line p-3">
                      <div className="flex items-center gap-2">
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-medium">{g.title}</p>
                          <p className="text-xs text-muted">{d >= tg ? `✓ ${t("islamicCalendar.goalComplete")} · ` : ""}{t("islamicCalendar.goalProgress", { a: d, b: tg })}</p>
                        </div>
                        {isCurrent && <>
                          <Button variant="ghost" className="min-w-11 px-2" aria-label={t("islamicCalendar.undoLabel", { name: g.title })} onClick={() => log(g, -1)}>−</Button>
                          <Button variant="soft" className="min-w-11 px-3" aria-label={t("islamicCalendar.logLabel", { name: g.title })} onClick={() => log(g, 1)}>{t("islamicCalendar.logOnce")}</Button>
                        </>}
                        <Button variant="ghost" className="min-w-11 px-2 text-danger" aria-label={t("islamicCalendar.removeGoal", { name: g.title })} onClick={() => remove("habitGoals", g.id)}>✕</Button>
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuemin={0} aria-valuemax={tg} aria-valuenow={Math.min(d, tg)} aria-label={g.title}>
                        <motion.div className="h-full rounded-full bg-primary" animate={{ width: `${pct * 100}%` }} />
                      </div>
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </ul>
          )}
        </div>
        <div>
          <form onSubmit={submit} noValidate className="grid gap-3 sm:grid-cols-[1fr_8rem_auto] sm:items-end">
            <Field label={t("islamicCalendar.goalTitle")} error={err.title}>
              <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={160} placeholder={t("islamicCalendar.goalPlaceholder")} className={inputCls} aria-invalid={!!err.title} />
            </Field>
            <Field label={t("islamicCalendar.goalTarget")} error={err.target}>
              <input value={target} onChange={(e) => setTarget(e.target.value)} type="number" min={1} max={100} inputMode="numeric" className={inputCls} aria-invalid={!!err.target} />
            </Field>
            <Button type="submit">{t("islamicCalendar.addGoal")}</Button>
          </form>
          {msg && <p role="status" className="mt-2 text-xs text-ok">{msg}</p>}
          <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-muted">{t("islamicCalendar.suggestions")}</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {m.goals.map((g, i) => {
              const name = pick(g, lang);
              return <li key={i}><button type="button" onClick={() => add(name, 1)} aria-label={t("islamicCalendar.addSuggestion", { name })} className="min-h-11 rounded-xl border border-dashed border-line px-3 py-2 text-left text-sm hover:bg-surface-2">+ {name}</button></li>;
            })}
          </ul>
          <p className="mt-2 text-xs text-muted">{t("islamicCalendar.editorialNote")}</p>
        </div>
      </div>
    </Card>
  );
}

function Overview({ onPick }: { onPick: (n: number) => void }) {
  const { t, lang } = useT();
  return (
    <section aria-labelledby="overview" className="mt-8">
      <h2 id="overview" className="font-display text-xl font-semibold">{t("islamicCalendar.overview")}</h2>
      <p className="mb-4 text-sm text-muted">{t("islamicCalendar.overviewHint")}</p>
      <motion.ul variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-40px" }} className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {MONTHS.map((mo) => {
          const key = mo.entries.filter((e) => e.key);
          return (
            <motion.li variants={rise} key={mo.n}>
              <Card className="flex h-full flex-col p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs text-muted tabular-nums">{mo.n}</p>
                    <h3 className="font-display text-lg font-semibold">{mo.name}</h3>
                  </div>
                  <p lang="ar" className="arabic text-xl text-gold">{mo.arabic}</p>
                </div>
                {mo.sacred && <span className="mt-1 w-fit rounded-full bg-gold-soft px-2 py-0.5 text-[11px] font-semibold">{t("islamicCalendar.sacred")}</span>}
                <ul className="mt-2 flex-1 space-y-1 text-sm">
                  {key.length ? key.map((e) => <li key={e.id} className="flex items-start gap-1.5"><span className="mt-1.5"><TypeDot type={e.type} /></span>{pick(e.title, lang)}</li>)
                    : <li className="text-muted italic">{t("islamicCalendar.noSpecific")}</li>}
                </ul>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button variant="ghost" className="flex-1" onClick={() => onPick(mo.n)} aria-label={t("islamicCalendar.viewOnCalendar", { month: mo.name })}>📅</Button>
                  <Link href={`/monthly-guidance?month=${mo.n}`} className="inline-flex min-h-11 flex-[3] items-center justify-center rounded-xl bg-primary-soft px-3 text-sm font-semibold text-primary hover:brightness-95">{t("islamicCalendar.openGuidance")}</Link>
                </div>
              </Card>
            </motion.li>
          );
        })}
      </motion.ul>
    </section>
  );
}
