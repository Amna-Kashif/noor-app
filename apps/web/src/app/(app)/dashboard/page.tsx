"use client";
import { motion } from "motion/react";
import { authClient } from "@/auth-client";
import { useMounted, useNow } from "@/client/hooks";
import { useSettings } from "@/client/settings";
import { OccasionStrip } from "@/components/occasions/OccasionStrip";
import { Skeleton, rise, stagger } from "@/components/ui";
import { hijriOf } from "@/lib/hijri";
import { DailyAyah } from "@/components/DailyAyah";
import { Crescent } from "@/components/ui";
import { useT } from "@/i18n";

const AR_MONTHS = ["محرم", "صفر", "ربيع الأول", "ربيع الآخر", "جمادى الأولى", "جمادى الآخرة", "رجب", "شعبان", "رمضان", "شوال", "ذو القعدة", "ذو الحجة"];
const arNum = (n: number) => n.toLocaleString("ar-EG", { useGrouping: false });
const STAR = `url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2756%27 height=%2756%27 viewBox=%270 0 56 56%27%3E%3Cpath d=%27M28 6l5 12 12-5-5 12 12 5-12 5 5 12-12-5-5 12-5-12-12 5 5-12-12-5 12-5-5-12 12 5z%27 fill=%27none%27 stroke=%27%23b8923a%27 stroke-opacity=%27.28%27 stroke-width=%271%27/%3E%3C/svg%3E")`;

export default function Dashboard() {
  const { t } = useT();
  const mounted = useMounted();
  const now = useNow(60_000);
  const s = useSettings();
  const { data: session } = authClient.useSession();

  if (!mounted) return <div className="space-y-4"><Skeleton className="h-56" /><Skeleton className="h-64" /><Skeleton className="h-48" /></div>;

  const hj = hijriOf(now, s.hijriAdjustment);
  const name = (s.displayName || session?.user.name || "").split(" ")[0];
  const h = now.getHours();
  const greet = h < 5 || h >= 21 ? t("occasions.greetingNight") : h < 12 ? t("occasions.greetingMorning") : h < 17 ? t("occasions.greetingAfternoon") : t("occasions.greetingEvening");

  return (
    <motion.div variants={stagger} initial="hidden" animate="show" className="mx-auto max-w-3xl space-y-5">
      <motion.div variants={rise} className="relative isolate overflow-hidden rounded-[2rem] border border-line bg-gradient-to-b from-surface to-primary-soft/50 px-5 pb-7 pt-6 text-center shadow-[var(--shadow)] sm:px-8 sm:pb-9 sm:pt-8">
        <div aria-hidden className="absolute inset-0 -z-10 opacity-80 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" style={{ backgroundImage: STAR }} />
        <div aria-hidden className="absolute left-1/2 top-0 -z-10 h-40 w-72 -translate-x-1/2 rounded-full bg-gold/20 blur-3xl" />
        <p lang="ar" dir="rtl" className="arabic !leading-normal text-2xl text-gold sm:text-3xl">ٱلسَّلَامُ عَلَيْكُمْ</p>
        <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.22em] text-muted">{greet}{name ? ", " + name : ""}</p>
        <div className="mx-auto my-5 grid h-12 w-12 place-items-center rounded-full bg-primary text-[#f0cf7a] shadow-[0_8px_24px_-8px_rgba(6,80,60,0.7)]"><Crescent className="h-6 w-6" /></div>
        <p lang="ar" dir="rtl" className="arabic !leading-tight text-6xl text-primary sm:text-7xl">{arNum(hj.day)}</p>
        <p lang="ar" dir="rtl" className="arabic !leading-tight text-3xl text-ink sm:text-4xl">{AR_MONTHS[hj.month - 1]} <span className="text-gold">{arNum(hj.year)} هـ</span></p>
        <p className="font-display mt-4 text-lg sm:text-xl">{hj.day} {hj.monthName} {hj.year} AH</p>
        <p className="mt-1 text-xs text-muted">{now.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p>
      </motion.div>

      <motion.div variants={rise}><DailyAyah now={now} /></motion.div>
      <motion.div variants={rise}><OccasionStrip limit={5} includeWeekly /></motion.div>
    </motion.div>
  );
}
