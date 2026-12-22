"use client";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { useNow } from "@/client/hooks";
import type { CalendarState } from "@/client/occasions";
import { photoFor } from "@/content/photos";
import type { Upcoming } from "@/content/occasions-resolve";
import { dateOfSerial, hijriLabel, type Hmd } from "@/lib/hijri-engine";
import { pick, useT, type TKey } from "@/i18n";
import { cx } from "@/components/ui";

const fmtLong = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const fmtShort = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
export const gregorian = (serial: number, long = true) => (long ? fmtLong : fmtShort).format(dateOfSerial(serial));
export const hijriStr = (h: Hmd) => hijriLabel(h);

/** Time of the sunset that begins the occasion's first Islamic day (its first night); approximate beyond today. */
export function nightStartOf(u: Upcoming, cal: CalendarState): Date | null {
  const dayBefore = u.occ.start - 1;
  const base = cal.maghrib ?? (() => { const d = new Date(cal.nowDate); d.setHours(18, 0, 0, 0); return d; })();
  const t = base.getTime() + (dayBefore - cal.now.civilSerial) * 86_400_000;
  return Number.isFinite(t) ? new Date(t) : null;
}

export function Countdown({ target, className }: { target: Date | null; className?: string }) {
  const { t } = useT();
  const now = useNow(1000);
  if (!target || now.getTime() === 0) return null;
  const ms = target.getTime() - now.getTime();
  if (ms <= 0) return <span className={className}>{t("occasions.countdownNow")}</span>;
  const d = Math.floor(ms / 86_400_000), h = Math.floor((ms % 86_400_000) / 3_600_000), m = Math.floor((ms % 3_600_000) / 60_000), s = Math.floor((ms % 60_000) / 1000);
  return (
    <span className={cx("tabular-nums", className)} aria-label={t("occasions.countdownDays", { d, h, m })}>
      {d > 0 && <><b>{d}</b><span className="opacity-70">d </span></>}<b>{String(h).padStart(2, "0")}</b><span className="opacity-70">h </span><b>{String(m).padStart(2, "0")}</b><span className="opacity-70">m </span><b>{String(s).padStart(2, "0")}</b><span className="opacity-70">s</span>
    </span>
  );
}

const PHASE_KEY: Record<string, TKey> = {
  tonight: "occasions.phase_tonight", today: "occasions.phase_today", ongoing: "occasions.phase_ongoing", tomorrow: "occasions.phase_tomorrow",
  soon: "occasions.phase_soon", later: "occasions.phase_later", past: "occasions.phase_past",
};

export function PhaseBadge({ u, className }: { u: Upcoming; className?: string }) {
  const { t } = useT();
  const k = u.phase.kind;
  const hot = k === "tonight" || k === "today" || k === "ongoing";
  return (
    <span className={cx("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide", hot ? "bg-gold text-[#2b2108]" : k === "tomorrow" ? "bg-primary text-primary-ink" : "bg-surface-2 text-muted", className)}>
      {hot && <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-current motion-safe:animate-pulse" />}
      {t(PHASE_KEY[k])}
    </span>
  );
}

/** "in 3 days", "tomorrow", … for list rows. */
export function whenText(u: Upcoming, t: (k: TKey, v?: Record<string, string | number>) => string) {
  const n = u.phase.days;
  if (u.phase.kind === "tonight" || u.phase.kind === "today" || u.phase.kind === "ongoing") return t(PHASE_KEY[u.phase.kind]);
  return n === 1 ? t("occasions.inOneDay") : t("occasions.inDays", { n });
}

/** Slow drifting stars + a crescent. Honours reduced motion (static when the user asks for it). */
export function SkyArt({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  const stars = [[12, 18, 1.6], [28, 8, 1.1], [44, 22, 1.4], [61, 10, 1.2], [78, 26, 1.7], [90, 12, 1.1], [20, 40, 1], [70, 44, 1.3]] as const;
  return (
    <svg viewBox="0 0 100 60" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      {stars.map(([x, y, r], i) => (
        <motion.circle key={i} cx={x} cy={y} r={r} fill="#fff7d6" initial={{ opacity: 0.3 }}
          animate={reduce ? { opacity: 0.7 } : { opacity: [0.25, 0.95, 0.25] }} transition={{ duration: 3 + (i % 4), repeat: Infinity, delay: i * 0.4, ease: "easeInOut" }} />
      ))}
      <motion.g animate={reduce ? undefined : { y: [0, -1.2, 0] }} transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}>
        <path d="M84 14a9 9 0 1 0 4.4 16.8A7.6 7.6 0 0 1 84 14z" fill="#f4d98a" />
      </motion.g>
    </svg>
  );
}

/** Photo header with a readable gradient, credit and the animated sky on top. */
export function OccasionHero({ occasionId, className, children, priority = false }: { occasionId: string; className?: string; children?: React.ReactNode; priority?: boolean }) {
  const p = photoFor(occasionId);
  return (
    <div className={cx("relative isolate overflow-hidden", className)}>
      <Image src={p.src} alt="" fill priority={priority} sizes="(max-width: 768px) 100vw, 720px" className="-z-30 object-cover" style={{ objectPosition: p.position }} />
      <div className="absolute inset-0 -z-20 bg-gradient-to-t from-[#0b1a17]/95 via-[#0b1a17]/55 to-[#0b1a17]/25" aria-hidden />
      <SkyArt className="absolute inset-0 -z-10 h-full w-full opacity-60 mix-blend-screen" />
      {children}
    </div>
  );
}

export function useOccasionTitle() {
  const { lang } = useT();
  return (u: Upcoming) => pick(u.occasion.title, lang);
}
