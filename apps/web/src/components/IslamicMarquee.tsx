"use client";
import Link from "next/link";
import { useCalendarState } from "@/client/occasions";
import { useSettings } from "@/client/settings";
import { useNow } from "@/client/hooks";
import { ramadanInfo } from "@/lib/hijri";
import { gregorian, hijriStr, whenText } from "@/components/occasions/shared";
import { pick, useT } from "@/i18n";

/**
 * A slim scrolling ticker (not a banner): Ramadan countdown first, then what is coming up.
 * It pauses on hover/focus; with reduced motion it becomes a plain, horizontally scrollable row.
 */
export function IslamicMarquee() {
  const { t, lang } = useT();
  const s = useSettings();
  const now = useNow(60_000);
  const cal = useCalendarState();
  const ram = ramadanInfo(now, s.hijriAdjustment);
  const items: { key: string; href: string; text: string; icon: string }[] = [];
  if (ram.isRamadan) {
    items.push({ key: "ram", href: "/calendar", icon: "🌙", text: t("occasions.marqueeRamadanDay", { n: ram.dayNumber ?? 0 }) });
    items.push({ key: "eid", href: "/islamic-occasions/eid-al-fitr", icon: "🎉", text: t("occasions.marqueeEidIn", { n: Math.max(0, ram.daysUntilEid) }) });
  } else if (ram.daysUntilStart != null) {
    items.push({ key: "ram", href: "/islamic-occasions/ramadan-begins", icon: "🌙", text: t("occasions.marqueeRamadanIn", { n: ram.daysUntilStart, y: ram.hijriYear ?? "" }) });
  }
  if (cal.ready) {
    for (const u of cal.upcoming.filter((x) => x.occasion.kind !== "weekly" && x.occasion.id !== "white-days" && x.occasion.id !== "ramadan-begins").slice(0, 5)) {
      items.push({ key: u.key, href: `/islamic-occasions/${u.occasion.id}`, icon: u.occasion.glyph, text: `${pick(u.occasion.title, lang)} · ${hijriStr(u.hijriStart)} · ${gregorian(u.occ.start, false)} · ${whenText(u, t)}` });
    }
  }
  if (!items.length) return null;
  const row = (hidden: boolean) => items.map((i) => (
    <Link key={(hidden ? "d-" : "") + i.key} href={i.href} tabIndex={hidden ? -1 : 0} className="inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap px-5 text-sm font-medium hover:text-primary">
      <span aria-hidden>{i.icon}</span>{i.text}<span aria-hidden className="ms-5 text-gold">✦</span>
    </Link>
  ));
  return (
    <nav aria-label={t("occasions.marqueeAria")} className="marquee rounded-full border border-line bg-surface">
      <div className="marquee-track">
        <div className="flex">{row(false)}</div>
        <div className="flex" aria-hidden="true">{row(true)}</div>
      </div>
    </nav>
  );
}
