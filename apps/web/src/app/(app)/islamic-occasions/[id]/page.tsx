"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { patchPlan, planKey, useCalendarState, usePlans, type ChecklistItem } from "@/client/occasions";
import { permission, requestPermission } from "@/client/notify";
import { DraftNote, LangSwitch } from "@/components/LangSwitch";
import { QuranPassage } from "@/components/QuranPassage";
import { SourceList, TypeLegend, TypeTag } from "@/components/calendar/TypeTag";
import { Countdown, gregorian, hijriStr, nightStartOf, OccasionHero, PhaseBadge, whenText } from "@/components/occasions/shared";
import { Card, Empty, Skeleton, cx, inputCls } from "@/components/ui";
import { entryById, occasionById } from "@/content/occasions";
import { occurrencesBetween } from "@/lib/hijri-engine";
import { MONTHS } from "@/content/months";
import { pick, useT, type TKey } from "@/i18n";

const GENERAL: TKey[] = ["occasions.g_salah", "occasions.g_quran", "occasions.g_dhikr", "occasions.g_istighfar", "occasions.g_dua", "occasions.g_repent", "occasions.g_charity", "occasions.g_reflect", "occasions.g_relations"];
const SUGGEST: TKey[] = ["occasions.g_salah", "occasions.g_quran", "occasions.g_istighfar", "occasions.g_charity", "occasions.g_relations"];

export default function OccasionPage() {
  const { id } = useParams<{ id: string }>();
  const { t, lang } = useT();
  const cal = useCalendarState();
  const plans = usePlans();
  const o = occasionById(id);
  const u = o ? cal.upcoming.find((x) => x.occasion.id === o.id) : undefined;
  const plan = u ? plans.get(planKey(o!.id, u.occ.hYear)) : undefined;
  const [draft, setDraft] = useState("");
  const [note, setNote] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  // Opening a page counts as exploring it (feeds the timeline and keeps the popup from repeating).
  useEffect(() => { if (o && u && !plan?.viewedAt) patchPlan(o.id, u.occ.hYear, { viewedAt: new Date().toISOString() }); }, [o, u, plan?.viewedAt]);

  if (!o) return <Empty title="—" body={t("occasions.empty")} action={<Link href="/islamic-occasions" className="text-sm font-semibold text-primary underline">{t("occasions.back")}</Link>} />;
  if (!cal.ready || !u) return <div className="space-y-4"><Skeleton className="h-56" /><Skeleton className="h-40" /><Skeleton className="h-64" /></div>;

  const hY = u.occ.hYear;
  const checklist: ChecklistItem[] = plan?.checklist ?? [];
  const done = checklist.filter((c) => c.done).length;
  const pct = checklist.length ? Math.round((done / checklist.length) * 100) : 0;
  const month = MONTHS[o.month - 1];
  const here = u.phase.kind === "tonight" || u.phase.kind === "today" || u.phase.kind === "ongoing";
  const days = u.phase.days;
  const step = here ? (u.phase.kind === "ongoing" ? "night" : "night") : days === 1 ? "d1" : days <= 3 ? "d3" : null;
  const justEnded = occurrencesBetween(o.schedule, cal.now.serial - 1, cal.now.serial - 1, cal.opts).some((x) => x.end === cal.now.serial - 1);
  const afterStep = justEnded && !here ? "after" : null;
  const cur = afterStep ?? step;

  const setList = (list: ChecklistItem[]) => patchPlan(o.id, hY, { checklist: list });
  const add = (text: string) => { const v = text.trim().slice(0, 200); if (!v || checklist.length >= 50) return; setList([...checklist, { id: crypto.randomUUID().slice(0, 8), text: v, done: false }]); };
  const toggleRemind = async () => {
    const next = !plan?.remind;
    patchPlan(o.id, hY, { remind: next });
    if (next && permission() === "default") await requestPermission();
  };

  const steps: { k: "prep_d3" | "prep_d1" | "prep_night" | "prep_after"; on: string }[] = [
    { k: "prep_d3", on: "d3" }, { k: "prep_d1", on: "d1" }, { k: "prep_night", on: "night" }, { k: "prep_after", on: "after" },
  ];

  return (
    <article>
      <Link href="/islamic-occasions" className="mb-3 inline-flex min-h-11 items-center text-sm font-semibold text-primary">‹ {t("occasions.back")}</Link>

      <OccasionHero occasionId={o.id} priority className="rounded-[var(--radius-card)] p-5 text-white sm:p-8">
        <div className="flex flex-wrap items-center gap-2"><PhaseBadge u={u} /><TypeTag type={o.status} className="!bg-white/15 !text-white !border-white/30" /></div>
        <h1 className="font-display mt-3 text-3xl font-semibold leading-tight sm:text-4xl">{o.glyph} {pick(o.title, lang)}</h1>
        {o.arabic && <p lang="ar" className="arabic mt-1 text-2xl text-[#f4d98a]">{o.arabic}</p>}
        <p className="mt-2 max-w-prose text-sm opacity-95">{pick(o.tagline, lang)}</p>
        <dl className="mt-4 grid max-w-md grid-cols-2 gap-2 text-xs">
          <div className="rounded-lg bg-black/35 p-2"><dt className="opacity-70">{t("occasions.hijriDate")}</dt><dd className="mt-0.5 font-semibold">{hijriStr(u.hijriStart)}</dd></div>
          <div className="rounded-lg bg-black/35 p-2"><dt className="opacity-70">{t("occasions.gregorian")}</dt><dd className="mt-0.5 font-semibold">{gregorian(u.occ.start, false)}</dd></div>
        </dl>
        <p className="mt-3 text-sm">
          {u.phase.nightBeginsAtSunset && <span className="font-semibold text-[#f4d98a]">{t("occasions.nightBeginsAtSunset")} · </span>}
          {!here && days > 0 && <><span className="opacity-80">{t("occasions.countdownTo")}: </span><Countdown target={nightStartOf(u, cal)} className="text-[#f4d98a]" /></>}
          {here && <span className="font-semibold text-[#f4d98a]">{whenText(u, t)}</span>}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={toggleRemind} aria-pressed={!!plan?.remind} className={cx("inline-flex min-h-11 items-center gap-1.5 rounded-xl px-4 text-sm font-semibold", plan?.remind ? "bg-gold text-[#2b2108]" : "bg-white/15 text-white hover:bg-white/25")}>🔔 {plan?.remind ? t("occasions.reminderOn") : t("occasions.remind")}</button>
          <button type="button" onClick={() => patchPlan(o.id, hY, { saved: !plan?.saved })} aria-pressed={!!plan?.saved} className={cx("inline-flex min-h-11 items-center gap-1.5 rounded-xl px-4 text-sm font-semibold", plan?.saved ? "bg-gold text-[#2b2108]" : "bg-white/15 text-white hover:bg-white/25")}>{plan?.saved ? "★" : "☆"} {plan?.saved ? t("occasions.saved") : t("occasions.save")}</button>
        </div>
      </OccasionHero>
      {lang !== "en" && <DraftNote className="mt-4" />}
      <div className="mt-3 flex justify-end"><LangSwitch /></div>

      <div className="mt-2 grid gap-5 lg:grid-cols-2">
        <Card aria-labelledby="about-h">
          <h2 id="about-h" className="font-display text-xl font-semibold">{t("occasions.about")}</h2>
          <p className="mt-2 text-sm leading-relaxed">{pick(o.about, lang)}</p>
          <h3 className="mt-4 text-[11px] font-semibold uppercase tracking-wide text-muted">{t("occasions.dateDiff")}</h3>
          <p className="mt-1 text-sm leading-relaxed">{pick(o.dateNote, lang)}</p>
          <p className="mt-2 text-xs text-muted">{t("occasions.calcNote", { conv: t(cal.opts.convention === "civil" ? "occasions.conv_civil" : "occasions.conv_umalqura"), adj: cal.opts.adjust ? t("occasions.adjOffset", { n: cal.opts.adjust ?? 0 }) : "" })} <Link href="/settings#occasions" className="inline-flex min-h-11 items-center font-semibold text-primary underline">{t("occasions.adjustLink")}</Link></p>
        </Card>

        <Card aria-labelledby="refl-h">
          <h2 id="refl-h" className="font-display text-xl font-semibold">{t("occasions.reflection")}</h2>
          <p className="mt-2 rounded-xl bg-surface-2 p-3 text-sm leading-relaxed">{pick(o.reflection, lang)}</p>
          <h3 className="mt-4 text-[11px] font-semibold uppercase tracking-wide text-muted">{t("occasions.avoid")}</h3>
          <p className="mt-1 rounded-xl border border-dashed border-gold/60 p-3 text-sm leading-relaxed">{pick(o.avoid, lang)}</p>
        </Card>
      </div>

      {/* ───────── Recommended ibadah ───────── */}
      <Card className="mt-5 scroll-mt-20" id="worship" aria-labelledby="worship-h">
        <h2 id="worship-h" className="font-display text-xl font-semibold">{t("occasions.worship")}</h2>
        <p className="mt-1 text-sm text-muted">{t("occasions.worshipIntro")}</p>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">{GENERAL.map((k) => <li key={k} className="flex gap-2 rounded-xl bg-surface-2 p-3 text-sm"><span aria-hidden className="text-primary">✓</span>{t(k)}</li>)}</ul>
        <h3 className="mt-5 text-[11px] font-semibold uppercase tracking-wide text-muted">{t("occasions.establishedActs")}</h3>
        {o.established.length ? (
          <ul className="mt-2 space-y-3">{o.established.map((e, i) => <li key={i} className="rounded-xl border border-primary/30 p-3"><p className="text-sm font-medium">{pick(e.text, lang)}</p><SourceList sources={e.sources} /></li>)}</ul>
        ) : <p className="mt-1 text-sm text-muted">{t("occasions.noneEstablished")}</p>}
      </Card>

      {/* ───────── Evidence & authenticity ───────── */}
      <section className="mt-6" aria-labelledby="evi-h">
        <h2 id="evi-h" className="font-display text-xl font-semibold">🔍 {t("occasions.evidence")}</h2>
        <p className="mb-3 text-sm text-muted">{t("occasions.evidenceIntro")}</p>
        <div className="grid gap-4 lg:grid-cols-2">
          {o.entries.map((eid) => {
            const e = entryById(eid);
            if (!e) return null;
            return (
              <Card key={eid} className={cx(e.type === "cultural" && "border-dashed", e.type === "scholarlyDifference" && "border-gold/60")}>
                <TypeTag type={e.type} />
                <h3 className="font-display mt-2 text-lg font-semibold">{pick(e.title, lang)}</h3>
                <p className="mt-2 text-sm leading-relaxed">{pick(e.text, lang)}</p>
                <SourceList sources={e.sources} />
              </Card>
            );
          })}
        </div>
        <Card className="mt-4 bg-surface-2/60">
          <TypeLegend compact />
          <h3 className="mt-4 text-[11px] font-semibold uppercase tracking-wide text-muted">{t("occasions.verification")}</h3>
          <p className="mt-1 text-sm">{t("occasions.verifyStatus")}</p>
          <p className="mt-2 text-sm"><span className="rounded-full bg-gold-soft px-2 py-0.5 text-[11px] font-semibold">{t("occasions.reviewNeeded")}</span> {pick(o.review, lang)}</p>
        </Card>
      </section>

      {/* ───────── Du'as ───────── */}
      <Card className="mt-6" aria-labelledby="duas-h">
        <h2 id="duas-h" className="font-display text-xl font-semibold">🤲 {t("occasions.duas")}</h2>
        <p className="mb-3 text-sm text-muted">{t("occasions.duasNote")}</p>
        <div className="space-y-4">{o.duas.map((d) => <div key={`${d.surah}:${d.from}`} className="rounded-xl bg-surface-2 p-3"><QuranPassage surah={d.surah} from={d.from} to={d.to} /></div>)}</div>
      </Card>

      {/* ───────── Prepare my heart ───────── */}
      <section className="mt-6" aria-labelledby="prep-h">
        <h2 id="prep-h" className="font-display text-xl font-semibold">💗 {t("occasions.prepare")}</h2>
        <p className="mb-3 text-sm text-muted">{t("occasions.prepareSub")}</p>
        <ol className="grid gap-3 md:grid-cols-4">
          {steps.map((st, i) => {
            const on = cur === st.on;
            return (
              <motion.li key={st.k} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.06 }}
                className={cx("rounded-[var(--radius-card)] border p-4", on ? "border-gold bg-gold-soft/40" : "border-line bg-surface")} aria-current={on ? "step" : undefined}>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">{i + 1} · {t(`occasions.${st.k}` as TKey)}{on && <span className="ms-1 text-gold">● {t("occasions.prepNow")}</span>}</p>
                <p className="mt-1 text-sm">{t(`occasions.${st.k}_t` as TKey, { name: pick(o.title, lang) })}</p>
              </motion.li>
            );
          })}
        </ol>
      </section>

      {/* ───────── Personal planner ───────── */}
      <Card className="mt-6" aria-labelledby="plan-h">
        <h2 id="plan-h" className="font-display text-xl font-semibold">📝 {t("occasions.planner")}</h2>
        <p className="mt-1 text-sm text-muted">{t("occasions.plannerSub", { sync: "" }).replace("{sync}", "")}</p>
        {!permissionGranted() && plan?.remind && <p className="mt-2 text-xs text-muted">{t("occasions.reminderHelp")}</p>}

        <div className="mt-4 grid gap-5 lg:grid-cols-2">
          <div>
            <h3 className="text-sm font-semibold">{t("occasions.checklist")}</h3>
            <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); add(draft); setDraft(""); }}>
              <input value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={200} placeholder={t("occasions.checkPlaceholder")} aria-label={t("occasions.checkPlaceholder")} className={inputCls} />
              <button type="submit" className="min-h-11 shrink-0 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-ink hover:brightness-110">{t("occasions.checkAdd")}</button>
            </form>
            <p className="mt-3 text-[11px] font-semibold uppercase tracking-wide text-muted">{t("occasions.suggestGoal")}</p>
            <div className="mt-1 flex flex-wrap gap-2">{SUGGEST.map((k) => <button key={k} type="button" onClick={() => add(t(k))} className="min-h-11 rounded-full border border-line px-3 text-left text-xs hover:bg-surface-2">+ {t(k).split(/[.,:]/)[0]}</button>)}</div>
            {checklist.length === 0 ? <p className="mt-3 text-sm text-muted">{t("occasions.checkEmpty")}</p> : (
              <ul className="mt-3 space-y-2">
                {checklist.map((c) => (
                  <li key={c.id} className="flex items-center gap-2 rounded-xl bg-surface-2 px-3">
                    <label className="flex min-h-11 flex-1 items-center gap-3 text-sm"><input type="checkbox" checked={c.done} className="h-5 w-5 accent-[var(--primary)]" onChange={() => setList(checklist.map((x) => (x.id === c.id ? { ...x, done: !x.done } : x)))} /><span className={cx(c.done && "text-muted line-through")}>{c.text}</span></label>
                    <button type="button" aria-label={t("occasions.checkRemove", { item: c.text })} onClick={() => setList(checklist.filter((x) => x.id !== c.id))} className="grid h-11 w-11 place-items-center rounded-lg text-muted hover:bg-surface hover:text-danger">×</button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div>
            <h3 className="text-sm font-semibold">{t("occasions.review")}</h3>
            {checklist.length === 0 ? <p className="mt-2 text-sm text-muted">{t("occasions.reviewEmpty")}</p> : (
              <div className="mt-2">
                <div role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={t("occasions.checkProgress", { done, total: checklist.length })} className="h-3 overflow-hidden rounded-full bg-surface-2">
                  <motion.div className="h-full rounded-full bg-primary" initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.6, ease: "easeOut" }} />
                </div>
                <p className="mt-1 text-sm text-muted">{t("occasions.checkProgress", { done, total: checklist.length })}</p>
              </div>
            )}
            <h3 className="mt-5 text-sm font-semibold">{t("occasions.noteLabel")}</h3>
            <textarea key={`${o.id}-${hY}-${plan?.id ?? "new"}`} defaultValue={plan?.note ?? ""} onChange={() => setSaved(false)} id="occ-note" rows={5} maxLength={5000} placeholder={t("occasions.notePlaceholder")} className={cx(inputCls, "mt-2 py-2")} />
            <div className="mt-2 flex items-center gap-3">
              <button type="button" onClick={() => { const v = (document.getElementById("occ-note") as HTMLTextAreaElement).value.trim(); patchPlan(o.id, hY, { note: v || null }); setSaved(true); setNote(v ? t("occasions.noteSaved") : null); }} className="min-h-11 rounded-xl border border-line px-4 text-sm font-semibold hover:bg-surface-2">{t("occasions.noteSave")}</button>
              <span role="status" aria-live="polite" className="text-xs text-primary">{saved ? note : ""}</span>
            </div>
          </div>
        </div>
      </Card>

      {/* ───────── Knowledge discovery ───────── */}
      <section className="mt-6" aria-labelledby="disc-h">
        <h2 id="disc-h" className="font-display text-xl font-semibold">🧭 {t("occasions.discoverTitle")}</h2>
        <p className="mb-3 text-sm text-muted">{t("occasions.discoverSub")}</p>
        <ul className="flex flex-wrap gap-2">
          <li><Link href={`/monthly-guidance?month=${o.month}`} className="inline-flex min-h-11 items-center rounded-full bg-primary-soft px-4 text-sm font-semibold text-primary">🌙 {t("occasions.monthPage", { month: month.name })}</Link></li>
          {o.related.map((r) => <li key={r.href}><Link href={r.href} className="inline-flex min-h-11 items-center rounded-full border border-line px-4 text-sm font-medium hover:bg-surface-2">{pick(r.label, lang)}</Link></li>)}
          <li><Link href="/asma-ul-husna" className="inline-flex min-h-11 items-center rounded-full border border-line px-4 text-sm font-medium hover:bg-surface-2">{t("nav.asma")}</Link></li>
          <li><Link href="/stories" className="inline-flex min-h-11 items-center rounded-full border border-line px-4 text-sm font-medium hover:bg-surface-2">{t("nav.stories")}</Link></li>
          <li><Link href="/spiritual-timeline" className="inline-flex min-h-11 items-center rounded-full border border-line px-4 text-sm font-medium hover:bg-surface-2">{t("nav.timeline")}</Link></li>
        </ul>
      </section>
      <p className="mt-6 text-xs text-muted">{t("occasions.moonNote")}</p>
    </article>
  );
}

function permissionGranted() { return typeof Notification !== "undefined" && Notification.permission === "granted"; }
