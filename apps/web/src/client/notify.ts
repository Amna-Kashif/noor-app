"use client";
import { fastingTargets, prayerTimesFor, type PrayerConfig } from "@/lib/prayer";
import { ramadanInfo } from "@/lib/hijri";
import type { Settings } from "./settings";
import { rowsOf } from "./store";
import { planOccasionReminders } from "./occasion-notify";

/**
 * Browser notifications. IMPORTANT LIMITATION: browsers cannot fire a
 * notification at a scheduled time while the app is fully closed without a
 * push server. So the web app schedules in-page timers (works while the tab or
 * installed PWA is open/backgrounded); the mobile app uses true OS-scheduled
 * local notifications. Timers are recomputed from the real clock + timezone, so
 * DST changes are handled automatically.
 */
export type Perm = "granted" | "denied" | "default" | "unsupported";
export const permission = (): Perm => (typeof Notification === "undefined" ? "unsupported" : Notification.permission);
export async function requestPermission(): Promise<Perm> {
  if (typeof Notification === "undefined") return "unsupported";
  return Notification.requestPermission();
}

async function show(title: string, body: string, tag: string) {
  if (permission() !== "granted") return;
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    if (reg) { await reg.showNotification(title, { body, tag, icon: "/icon.svg" }); return; }
  } catch { /* fall through */ }
  new Notification(title, { body, tag, icon: "/icon.svg" });
}
export const testNotification = () => show("Noor", "Notifications are working. Ramadan Mubarak 🌙", "test");

let timers: ReturnType<typeof setTimeout>[] = [];
export function stopScheduler() { timers.forEach(clearTimeout); timers = []; }

export interface Planned { at: Date; title: string; body: string; tag: string }

/** Pure planner (unit-tested): which notifications fall in the next `hours`. */
export function planNotifications(now: Date, cfg: PrayerConfig, n: Settings["notify"], hijriAdj: number, hours = 26): Planned[] {
  const out: Planned[] = [];
  const names: Record<string, string> = { fajr: "Fajr", dhuhr: "Dhuhr", asr: "Asr", maghrib: "Maghrib", isha: "Isha" };
  const limit = now.getTime() + hours * 3_600_000;
  const ram = ramadanInfo(now, hijriAdj);
  for (let d = 0; d <= 1; d++) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d, 12);
    const t = prayerTimesFor(day, cfg);
    if (n.prayer) for (const p of ["fajr", "dhuhr", "asr", "maghrib", "isha"] as const) {
      out.push({ at: new Date(t[p].getTime() - n.prayerLead * 60_000), title: `${names[p]} prayer`, body: n.prayerLead ? `${names[p]} in ${n.prayerLead} minutes` : `It's time for ${names[p]}`, tag: `prayer-${p}-${d}` });
    }
    if (ram.isRamadan || (ram.daysUntilStart ?? 99) <= 1) {
      if (n.suhoor) out.push({ at: new Date(t.fajr.getTime() - n.suhoorLead * 60_000), title: "Suhoor", body: `Fajr is in ${n.suhoorLead} minutes — time to finish suhoor`, tag: `suhoor-${d}` });
      if (n.iftar) out.push({ at: new Date(t.maghrib.getTime() - n.iftarLead * 60_000), title: "Iftar", body: n.iftarLead ? `Iftar in ${n.iftarLead} minutes — prepare your dua` : "It's time for iftar", tag: `iftar-${d}` });
    }
  }
  void fastingTargets;
  return out.filter((p) => p.at.getTime() > now.getTime() && p.at.getTime() <= limit && !Number.isNaN(p.at.getTime())).sort((a, b) => a.at.getTime() - b.at.getTime());
}

export function startScheduler(cfg: PrayerConfig | null, s: Settings) {
  stopScheduler();
  if (!cfg || permission() !== "granted") return;
  const now = new Date();
  for (const p of planNotifications(now, cfg, s.notify, s.hijriAdjustment)) {
    timers.push(setTimeout(() => void show(p.title, p.body, p.tag), p.at.getTime() - now.getTime()));
  }
  const reminders = (rowsOf("occasionPlans") as unknown as { occasionKey: string; hijriYear: number; remind?: boolean }[]).filter((r) => r.remind);
  const tz = s.location?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone;
  for (const p of planOccasionReminders(now, cfg, tz, { adjust: s.hijriAdjustment, convention: s.calendarConvention }, s.language, reminders)) {
    timers.push(setTimeout(() => void show(p.title, p.body, p.tag), p.at.getTime() - now.getTime()));
  }
  // Re-plan in 30 minutes (also picks up timezone/DST shifts and new settings).
  timers.push(setTimeout(() => startScheduler(cfg, s), 30 * 60_000));
}
