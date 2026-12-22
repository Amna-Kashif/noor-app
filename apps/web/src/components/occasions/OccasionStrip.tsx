"use client";
import Link from "next/link";
import { useCalendarState } from "@/client/occasions";
import { Card, Skeleton } from "@/components/ui";
import { pick, useT } from "@/i18n";
import { gregorian, hijriStr, PhaseBadge, whenText } from "./shared";

/** A compact "blessed times" card for the dashboard and the Islamic calendar: what is on now and what is next. */
export function OccasionStrip({ limit = 3, includeWeekly = false }: { limit?: number; includeWeekly?: boolean }) {
  const { t, lang } = useT();
  const cal = useCalendarState();
  if (!cal.ready) return <Skeleton className="h-40" />;
  const list = cal.upcoming.filter((u) => (includeWeekly || u.occasion.kind !== "weekly") && u.occasion.id !== "white-days").slice(0, limit);
  return (
    <Card aria-labelledby="occ-strip-h">
      <div className="flex items-center justify-between gap-2">
        <h2 id="occ-strip-h" className="font-display text-lg font-semibold">🌙 {t("occasions.dashboardTitle")}</h2>
        <Link href="/islamic-occasions" className="inline-flex min-h-11 items-center text-sm font-semibold text-primary">{t("occasions.dashboardMore")} ›</Link>
      </div>
      {list.length === 0 ? <p className="mt-2 text-sm text-muted">{t("occasions.dashboardNone")}</p> : (
        <ul className="mt-2 divide-y divide-line">
          {list.map((u) => (
            <li key={u.key}>
              <Link href={`/islamic-occasions/${u.occasion.id}`} className="flex min-h-14 items-center gap-3 py-2 hover:bg-surface-2/60">
                <span aria-hidden className="text-2xl">{u.occasion.glyph}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{pick(u.occasion.title, lang)}</span>
                  <span className="block text-xs text-muted">{hijriStr(u.hijriStart)} · {gregorian(u.occ.start, false)} · {whenText(u, t)}</span>
                </span>
                <PhaseBadge u={u} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
