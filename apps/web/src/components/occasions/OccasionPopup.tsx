"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useSettings } from "@/client/settings";
import { markDismissed, markViewed, patchPlan, personalOf, useCalendarState, usePlans } from "@/client/occasions";
import { permission, requestPermission } from "@/client/notify";
import { popupCandidate, type Upcoming } from "@/content/occasions-resolve";
import { QuranPassage } from "@/components/QuranPassage";
import { TypeTag } from "@/components/calendar/TypeTag";
import { Button } from "@/components/ui";
import { pick, useT } from "@/i18n";
import { Countdown, gregorian, hijriStr, nightStartOf, OccasionHero } from "./shared";

/**
 * The occasion card. It appears at most once per occasion per Hijri year (viewing it counts), only when an
 * occasion is within the user's chosen lead time (or has begun), never for weekly/monthly habits, and never
 * before onboarding is finished. Everything the user does here is stored in their `occasionPlans` row.
 */
export function OccasionPopup() {
  const cal = useCalendarState();
  const plans = usePlans();
  const s = useSettings();
  const [shown, setShown] = useState<Upcoming | null>(null);
  const [showDua, setShowDua] = useState(false);
  const cand = cal.ready && s.occasionPopups && s.onboarded ? popupCandidate(cal.upcoming, personalOf(plans), s.occasionLeadDays) : null;

  // Open after a short, calm delay, and record that it was seen so a refresh never repeats it.
  useEffect(() => {
    if (!cand || shown) return;
    const id = setTimeout(() => { setShown(cand); markViewed(cand); }, 1600);
    return () => clearTimeout(id);
  }, [cand, shown]);

  const close = () => { setShown(null); setShowDua(false); };
  return <AnimatePresence>{shown && <Card key={shown.key} u={shown} cal={cal} showDua={showDua} setShowDua={setShowDua} onClose={close} />}</AnimatePresence>;
}

function Card({ u, cal, showDua, setShowDua, onClose }: { u: Upcoming; cal: ReturnType<typeof useCalendarState>; showDua: boolean; setShowDua: (b: boolean) => void; onClose: () => void }) {
  const { t, lang } = useT();
  const plans = usePlans();
  const plan = plans.get(u.key);
  const o = u.occasion;
  const here = u.phase.kind === "tonight" || u.phase.kind === "today" || u.phase.kind === "ongoing";
  const name = pick(o.title, lang);
  const [note, setNote] = useState("");
  const first = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    first.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { markDismissed(u); onClose(); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [u, onClose]);

  const heading = u.phase.kind === "tonight" ? t("occasions.popupTonight", { name }) : u.phase.kind === "today" || u.phase.kind === "ongoing" ? t("occasions.popupToday", { name }) : t("occasions.popupBeginning", { name });
  const dismiss = () => { markDismissed(u); onClose(); };
  const remind = async () => {
    const next = !plan?.remind;
    patchPlan(o.id, u.occ.hYear, { remind: next });
    if (next && permission() === "default") await requestPermission();
    setNote(next ? t("occasions.reminded") : "");
  };
  const save = () => { const next = !plan?.saved; patchPlan(o.id, u.occ.hYear, { saved: next }); setNote(next ? t("occasions.saved") : ""); };
  const addToPlanner = () => {
    const list = plan?.checklist ?? [];
    if (!list.some((i) => i.id === "intention")) patchPlan(o.id, u.occ.hYear, { checklist: [...list, { id: "intention", text: t("occasions.intentionLabel"), done: false }], saved: true });
    setNote(t("occasions.added"));
  };
  const btn = "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-3 text-sm font-semibold active:scale-[0.97]";

  return (
    <motion.div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
      <button aria-label={t("occasions.close")} className="absolute inset-0 bg-black/55 backdrop-blur-[2px]" onClick={dismiss} tabIndex={-1} />
      <motion.div role="dialog" aria-modal="true" aria-labelledby="occ-popup-title"
        className="relative max-h-[92dvh] w-full max-w-lg overflow-y-auto overscroll-contain rounded-t-3xl border border-line bg-surface shadow-2xl sm:rounded-3xl"
        initial={{ y: 60, opacity: 0, scale: 0.98 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 40, opacity: 0 }} transition={{ type: "spring", stiffness: 320, damping: 32 }}>
        <OccasionHero occasionId={o.id} priority className="px-5 pb-4 pt-6 text-white">
          <button onClick={dismiss} aria-label={t("occasions.dismiss")} className="absolute end-3 top-3 grid h-11 w-11 place-items-center rounded-full bg-black/30 text-xl text-white hover:bg-black/50">×</button>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#f4d98a]">🌙 {here ? t("occasions.popupKickerHere") : t("occasions.popupKickerApproaching")}</p>
          <h2 id="occ-popup-title" className="font-display mt-2 text-xl font-semibold leading-tight sm:text-3xl">{heading}</h2>
          {o.arabic && <p lang="ar" className="arabic mt-1 text-xl text-[#f4d98a]">{o.arabic}</p>}
          <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-lg bg-black/30 p-2"><dt className="opacity-70">{t("occasions.hijriDate")}</dt><dd className="mt-0.5 font-semibold">{hijriStr(u.hijriStart)}</dd></div>
            <div className="rounded-lg bg-black/30 p-2"><dt className="opacity-70">{t("occasions.gregorian")}</dt><dd className="mt-0.5 font-semibold">{gregorian(u.occ.start, false)}</dd></div>
          </dl>
          {!here && (
            <p className="mt-3 text-sm">
              {u.phase.nightBeginsAtSunset ? <span className="font-semibold text-[#f4d98a]">{t("occasions.nightBeginsAtSunset")} · </span> : null}
              <span className="opacity-80">{t("occasions.countdownTo")}: </span><Countdown target={nightStartOf(u, cal)} className="text-[#f4d98a]" />
            </p>
          )}
        </OccasionHero>

        <div className="space-y-3 px-5 py-4">
          <div className="flex flex-wrap items-center gap-2"><TypeTag type={o.status} /><span className="text-xs text-muted">{t("occasions.moonNote")}</span></div>
          <p className="text-sm leading-relaxed">{pick(o.tagline, lang)}</p>

          <section aria-labelledby="occ-pop-est">
            <h3 id="occ-pop-est" className="text-[11px] font-semibold uppercase tracking-wide text-muted">{t("occasions.establishedHeading")}</h3>
            {o.established.length ? (
              <ul className="mt-1 list-disc space-y-1 ps-5 text-sm">{o.established.map((e, i) => <li key={i}>{pick(e.text, lang)}</li>)}</ul>
            ) : <p className="mt-1 text-sm text-muted">{t("occasions.noneEstablished")}</p>}
          </section>

          <section aria-labelledby="occ-pop-avoid" className="rounded-xl border border-dashed border-gold/60 p-3">
            <h3 id="occ-pop-avoid" className="text-[11px] font-semibold uppercase tracking-wide text-muted">{t("occasions.avoid")}</h3>
            <p className="mt-1 text-sm">{pick(o.avoid, lang)}</p>
          </section>

          {o.duas[0] && (
            <div>
              <button type="button" className="min-h-11 text-sm font-semibold text-primary underline" aria-expanded={showDua} onClick={() => setShowDua(!showDua)}>{t("occasions.duaHeading")} · {o.duas[0].surah}:{o.duas[0].from}</button>
              {showDua && <div className="mt-2 rounded-xl bg-surface-2 p-3"><QuranPassage surah={o.duas[0].surah} from={o.duas[0].from} to={o.duas[0].to} /><p className="mt-2 text-xs text-muted">{t("occasions.duasNote")}</p></div>}
            </div>
          )}
        </div>

        <div className="space-y-2 border-t border-line bg-surface px-5 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3">
          <p role="status" aria-live="polite" className="min-h-4 text-xs text-primary">{note}</p>
          <div className="grid grid-cols-2 gap-2">
            <Link ref={first} href={`/islamic-occasions/${o.id}`} onClick={onClose} className={`${btn} col-span-2 bg-primary text-primary-ink hover:brightness-110`}>{t("occasions.explore")}</Link>
            <Link href={`/islamic-occasions/${o.id}#worship`} onClick={onClose} className={`${btn} border border-line hover:bg-surface-2`}>{t("occasions.viewWorship")}</Link>
            <button onClick={addToPlanner} className={`${btn} border border-line hover:bg-surface-2`}>{t("occasions.addPlanner")}</button>
            <button onClick={remind} aria-pressed={!!plan?.remind} className={`${btn} ${plan?.remind ? "bg-primary-soft text-primary" : "border border-line hover:bg-surface-2"}`}>🔔 {plan?.remind ? t("occasions.reminderOn") : t("occasions.remind")}</button>
            <button onClick={save} aria-pressed={!!plan?.saved} className={`${btn} ${plan?.saved ? "bg-primary-soft text-primary" : "border border-line hover:bg-surface-2"}`}>{plan?.saved ? "★" : "☆"} {plan?.saved ? t("occasions.saved") : t("occasions.save")}</button>
          </div>
          <Button variant="ghost" className="w-full" onClick={dismiss}>{t("occasions.dismiss")}</Button>
        </div>
      </motion.div>
    </motion.div>
  );
}
