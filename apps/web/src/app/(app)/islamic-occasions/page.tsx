"use client";
import Link from "next/link";
import { useState } from "react";
import { motion } from "motion/react";
import { upsert, useRows } from "@/client/store";
import { useSettings } from "@/client/settings";
import { useCalendarState, usePlans } from "@/client/occasions";
import { DraftNote, LangSwitch } from "@/components/LangSwitch";
import { TypeTag } from "@/components/calendar/TypeTag";
import { Countdown, gregorian, hijriStr, nightStartOf, OccasionHero, PhaseBadge, whenText } from "@/components/occasions/shared";
import { Card, PageHeader, Skeleton, cx, rise, stagger } from "@/components/ui";
import { happeningNow, type Upcoming } from "@/content/occasions-resolve";
import { entryById } from "@/content/occasions";
import { SEASONS } from "@/content/occasions-seasons";
import { hijriOfSerial } from "@/lib/hijri-engine";
import { pick, useT, type TKey } from "@/i18n";

type Filter = "all" | "night" | "day" | "season" | "weekly" | "saved";
const GENERAL: TKey[] = ["occasions.g_salah", "occasions.g_quran", "occasions.g_dhikr", "occasions.g_istighfar", "occasions.g_dua", "occasions.g_repent", "occasions.g_charity", "occasions.g_reflect", "occasions.g_relations"];

export default function OccasionsPage() {
  const { t, lang } = useT();
  const cal = useCalendarState();
  const plans = usePlans();
  const [filter, setFilter] = useState<Filter>("all");
  if (!cal.ready) return <div className="space-y-4"><Skeleton className="h-56" /><Skeleton className="h-40" /><Skeleton className="h-64" /></div>;

  const now = cal.now;
  const here = happeningNow(cal.upcoming);
  const tonight = here.filter((u) => u.phase.kind === "tonight" || (u.phase.kind === "ongoing" && now.part === "night" && u.occasion.emphasis !== "day"));
  const tomorrowH = hijriOfSerial(now.serial + 1, cal.opts);
  const next = cal.upcoming.find((u) => u.phase.kind !== "past" && !here.includes(u) && u.occasion.kind !== "weekly" && u.occasion.id !== "white-days");
  const special = here.find((u) => u.occasion.kind !== "weekly") ?? here[0];
  const list = cal.upcoming.filter((u) => {
    if (filter === "all") return true;
    if (filter === "saved") return !!plans.get(u.key)?.saved;
    if (filter === "night") return u.occasion.emphasis === "night" || u.occasion.kind === "night";
    if (filter === "day") return u.occasion.kind === "day";
    return u.occasion.kind === filter;
  });
  const dayIdx = Math.floor(now.serial % GENERAL.length);

  return (
    <>
      <PageHeader title={t("occasions.title")} arabicTitle="المناسبات الإسلامية" subtitle={t("occasions.subtitle")} action={<LangSwitch />} />
      {lang !== "en" && <DraftNote className="mb-4" />}

      {/* ───────── Night & Day Companion ───────── */}
      <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} aria-labelledby="companion-h">
        <OccasionHero occasionId={tonight[0]?.occasion.id ?? "ramadan-begins"} priority className="rounded-[var(--radius-card)] p-5 text-white sm:p-7">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#f4d98a]">🌙 {t("occasions.companion")}</p>
          <h2 id="companion-h" className="font-display mt-2 text-3xl font-semibold sm:text-4xl">{hijriStr(now.hijri)}</h2>
          <p className="mt-1 text-sm opacity-90">{gregorian(now.civilSerial)} · {now.part === "night" ? "🌙" : "☀️"} {now.part === "night" ? t("occasions.phase_tonight") : t("occasions.phase_today")}</p>
          <p className="mt-1 text-xs opacity-80">{now.afterSunset ? t("occasions.afterSunset", { date: hijriStr(now.hijri) }) : t("occasions.beforeSunset", { date: hijriStr(tomorrowH) })}</p>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-black/35 p-3 backdrop-blur-sm">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#f4d98a]">{t("occasions.tonightIs")}</p>
              {tonight.length ? tonight.map((u) => (
                <Link key={u.key} href={`/islamic-occasions/${u.occasion.id}`} className="mt-1 flex min-h-11 items-center gap-2 font-semibold underline-offset-2 hover:underline">{u.occasion.glyph} {pick(u.occasion.title, lang)}</Link>
              )) : <p className="mt-1 text-sm opacity-90">{t("occasions.tonightNone")}</p>}
            </div>
            <div className="rounded-xl bg-black/35 p-3 backdrop-blur-sm">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#f4d98a]">{t("occasions.tomorrowIs", { date: gregorian(now.civilSerial + 1, false) })}</p>
              <p className="mt-1 font-semibold">{hijriStr(tomorrowH)}</p>
              {next && <p className="mt-1 text-xs opacity-90">{pick(next.occasion.title, lang)} · {whenText(next, t)}{" "}
                {next.phase.days <= 14 && <Countdown target={nightStartOf(next, cal)} />}</p>}
            </div>
          </div>
          {!cal.sunsetKnown && <p className="mt-3 text-xs text-[#f4d98a]">{t("occasions.sunsetFallback")}</p>}
        </OccasionHero>
        <p className="mt-2 px-1 text-xs text-muted">
          {t("occasions.calcNote", { conv: t(cal.opts.convention === "civil" ? "occasions.conv_civil" : "occasions.conv_umalqura"), adj: cal.opts.adjust ? t("occasions.adjOffset", { n: cal.opts.adjust ?? 0 }) : "" })}{" "}
          <Link href="/settings#occasions" className="inline-flex min-h-11 items-center font-semibold text-primary underline">{t("occasions.adjustLink")}</Link>
        </p>
      </motion.section>

      {/* ───────── Why is today special? ───────── */}
      <Card className="mt-6" aria-labelledby="why-h">
        <h2 id="why-h" className="font-display text-xl font-semibold">{t("occasions.whyTitle")}</h2>
        {special ? <WhySpecial u={special} /> : (
          <div className="mt-2">
            <p className="text-sm text-muted">{t("occasions.whyNone")}</p>
            <p className="mt-2 rounded-xl bg-surface-2 p-3 text-sm"><span className="text-[11px] font-semibold uppercase tracking-wide text-muted">{t("occasions.everyday")}</span><br />{t(GENERAL[dayIdx])}</p>
          </div>
        )}
      </Card>

      {/* ───────── Opportunity Radar ───────── */}
      <section className="mt-8" aria-labelledby="radar-h">
        <h2 id="radar-h" className="font-display text-2xl font-semibold">{t("occasions.radarTitle")}</h2>
        <p className="mb-3 text-sm text-muted">{t("occasions.radarSub")}</p>
        <div role="group" aria-label={t("occasions.radarTitle")} className="mb-4 flex flex-wrap gap-2">
          {(["all", "night", "day", "season", "weekly", "saved"] as Filter[]).map((f) => (
            <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}
              className={cx("min-h-11 rounded-full px-4 text-sm font-medium", filter === f ? "bg-ink text-bg" : "border border-line text-muted hover:bg-surface-2 hover:text-ink")}>
              {t(`occasions.filter${f === "night" ? "Nights" : f === "day" ? "Days" : f === "season" ? "Seasons" : f === "weekly" ? "Weekly" : f === "saved" ? "Saved" : "All"}` as TKey)}
            </button>
          ))}
        </div>
        {list.length === 0 ? <p className="rounded-xl border border-dashed border-line p-6 text-center text-sm text-muted">{t("occasions.empty")}</p> : (
          <motion.ul variants={stagger} initial="hidden" animate="show" className="grid gap-4 md:grid-cols-2">
            {list.map((u) => <RadarCard key={u.key} u={u} saved={!!plans.get(u.key)?.saved} remind={!!plans.get(u.key)?.remind} />)}
          </motion.ul>
        )}
      </section>

      {/* ───────── Seasons ───────── */}
      <Seasons current={now.hijri.m} />

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/spiritual-timeline" className="inline-flex min-h-11 items-center rounded-xl border border-line px-4 text-sm font-semibold hover:bg-surface-2">🕰️ {t("nav.timeline")}</Link>
        <Link href="/islamic-calendar" className="inline-flex min-h-11 items-center rounded-xl border border-line px-4 text-sm font-semibold hover:bg-surface-2">📅 {t("nav.islamicCalendar")}</Link>
        <Link href="/monthly-guidance" className="inline-flex min-h-11 items-center rounded-xl border border-line px-4 text-sm font-semibold hover:bg-surface-2">🌙 {t("nav.monthly")}</Link>
      </div>
    </>
  );
}

function WhySpecial({ u }: { u: Upcoming }) {
  const { t, lang } = useT();
  const o = u.occasion;
  const history = o.entries.map(entryById).filter((e) => e?.type === "historical");
  return (
    <div className="mt-2 space-y-3">
      <div className="flex flex-wrap items-center gap-2"><TypeTag type={o.status} /><PhaseBadge u={u} /></div>
      <h3 className="font-display text-lg font-semibold">{o.glyph} {pick(o.title, lang)}</h3>
      <p className="text-sm leading-relaxed">{pick(o.about, lang)}</p>
      {history.length > 0 && (
        <div><p className="text-[11px] font-semibold uppercase tracking-wide text-muted">{t("occasions.whyHistory")}</p>
          {history.map((e) => <p key={e!.id} className="mt-1 text-sm">{pick(e!.text, lang)}</p>)}</div>
      )}
      <div><p className="text-[11px] font-semibold uppercase tracking-wide text-muted">{t("occasions.whyDo")}</p>
        {o.established.length ? <ul className="mt-1 list-disc space-y-1 ps-5 text-sm">{o.established.map((e, i) => <li key={i}>{pick(e.text, lang)}</li>)}</ul> : <p className="mt-1 text-sm text-muted">{t("occasions.noneEstablished")}</p>}</div>
      <div><p className="text-[11px] font-semibold uppercase tracking-wide text-muted">{t("occasions.whyLearn")}</p><p className="mt-1 text-sm">{pick(o.reflection, lang)}</p></div>
      <div className="rounded-xl border border-dashed border-gold/60 p-3"><p className="text-[11px] font-semibold uppercase tracking-wide text-muted">{t("occasions.whyAvoid")}</p><p className="mt-1 text-sm">{pick(o.avoid, lang)}</p></div>
      <Link href={`/islamic-occasions/${o.id}`} className="inline-flex min-h-11 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-ink hover:brightness-110">{t("occasions.explore")}</Link>
    </div>
  );
}

function RadarCard({ u, saved, remind }: { u: Upcoming; saved: boolean; remind: boolean }) {
  const { t, lang } = useT();
  const o = u.occasion;
  return (
    <motion.li variants={rise}>
      <Link href={`/islamic-occasions/${o.id}`} className="group block h-full rounded-[var(--radius-card)] border border-line bg-surface p-5 shadow-[var(--shadow)] transition hover:-translate-y-0.5 hover:border-gold/60">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2"><PhaseBadge u={u} /><TypeTag type={o.status} /></div>
            <h3 className="font-display mt-2 text-lg font-semibold leading-snug">{o.glyph} {pick(o.title, lang)}</h3>
          </div>
          <span aria-hidden className="text-muted transition group-hover:translate-x-0.5">›</span>
        </div>
        <p className="mt-1 text-sm text-muted">{pick(o.tagline, lang)}</p>
        <p className="mt-3 text-xs"><b>{hijriStr(u.hijriStart)}</b> · {gregorian(u.occ.start, false)} · {whenText(u, t)}</p>
        {(saved || remind) && <p className="mt-2 flex gap-2 text-[11px] font-semibold text-primary">{saved && <span>★ {t("occasions.savedBadge")}</span>}{remind && <span>🔔 {t("occasions.remindBadge")}</span>}</p>}
      </Link>
    </motion.li>
  );
}

function Seasons({ current }: { current: number }) {
  const { t, lang } = useT();
  const goals = useRows<{ id: string; title: string }>("habitGoals");
  const [added, setAdded] = useState<string | null>(null);
  void useSettings();
  const start = (id: string) => {
    const s = SEASONS.find((x) => x.id === id)!;
    const title = pick(s.goal.title, lang).slice(0, 160);
    if (!goals.some((g) => g.title === title)) upsert("habitGoals", { presetKey: null, title, frequency: s.goal.frequency, target: s.goal.target, unit: s.goal.unit, reminderTime: null, active: true, position: goals.length });
    setAdded(id);
  };
  return (
    <section className="mt-10" aria-labelledby="seasons-h">
      <h2 id="seasons-h" className="font-display text-2xl font-semibold">{t("occasions.seasonsTitle")}</h2>
      <p className="mb-3 text-sm text-muted">{t("occasions.seasonsSub")}</p>
      <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {SEASONS.map((s) => {
          const isNow = s.months.includes(current);
          const has = goals.some((g) => g.title === pick(s.goal.title, lang).slice(0, 160));
          return (
            <li key={s.id}>
              <Card className={cx("h-full", isNow && "border-gold/70")}>
                <div className="flex items-start justify-between gap-2"><h3 className="font-display text-base font-semibold">{t(s.name)}</h3>{isNow && <span className="rounded-full bg-gold px-2 py-0.5 text-[11px] font-semibold text-[#2b2108]">{t("occasions.seasonCurrent")}</span>}</div>
                <p className="mt-1 text-sm text-muted">{t(s.description)}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button type="button" onClick={() => start(s.id)} disabled={has} className="inline-flex min-h-11 items-center rounded-xl border border-line px-3 text-sm font-semibold hover:bg-surface-2 disabled:opacity-60">{has || added === s.id ? `✓ ${t("occasions.seasonStarted")}` : t("occasions.seasonStart")}</button>
                  <Link href={s.href} className="inline-flex min-h-11 items-center px-2 text-sm font-semibold text-primary underline">{t("occasions.seasonOpen")}</Link>
                </div>
              </Card>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
