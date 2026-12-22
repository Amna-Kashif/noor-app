"use client";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useSettings } from "./settings";
import type { PrayerConfig } from "@/lib/prayer";

/** Re-renders every `ms` with the current time (real clock — all countdowns derive from this). */
export function useNow(ms = 1000): Date {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return now ?? new Date(0);
}
/** false during SSR/first paint so time-dependent UI never hydrates with a stale server clock. */
export function useMounted() {
  return useSyncExternalStore(() => () => {}, () => true, () => false);
}

/** Local calendar date key YYYY-MM-DD for a Date. */
export function dayKey(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function usePrayerConfig(): PrayerConfig | null {
  const s = useSettings();
  return useMemo(() => s.location ? {
    latitude: s.location.latitude, longitude: s.location.longitude, method: s.method, madhab: s.madhab,
    highLatitudeRule: s.highLatitudeRule, adjustments: s.adjustments,
  } : null, [s.location, s.method, s.madhab, s.highLatitudeRule, s.adjustments]);
}
