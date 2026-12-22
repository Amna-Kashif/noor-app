"use client";
import { useSyncExternalStore } from "react";
import type { MethodKey, HighLatRule } from "@/lib/prayer";

export interface Settings {
  method: MethodKey; madhab: "shafi" | "hanafi"; highLatitudeRule: HighLatRule; adjustments: Record<string, number>;
  hijriAdjustment: number; theme: "light" | "dark" | "system"; fontScale: number; reduceMotion: boolean; language: "en" | "ur-Latn"; onboarded: boolean; interests: string[];
  calendarConvention: "umalqura" | "civil"; occasionPopups: boolean; occasionLeadDays: number;
  displayName: string;
  /** active location (also synced as a `locations` row) */
  location: { label: string; latitude: number; longitude: number; timezone: string } | null;
  notify: { prayer: boolean; suhoor: boolean; iftar: boolean; quran: boolean; worship: boolean; lastTenNights: boolean; prayerLead: number; suhoorLead: number; iftarLead: number };
  dirty: boolean; // true while local changes await upload to /api/settings
}

export const DEFAULTS: Settings = {
  method: "MuslimWorldLeague", madhab: "shafi", highLatitudeRule: "auto", adjustments: {},
  hijriAdjustment: 0, theme: "system", fontScale: 1, reduceMotion: false, language: "en", onboarded: false, interests: [], calendarConvention: "umalqura", occasionPopups: true, occasionLeadDays: 3, displayName: "",
  location: null,
  notify: { prayer: true, suhoor: true, iftar: true, quran: false, worship: false, lastTenNights: true, prayerLead: 0, suhoorLead: 30, iftarLead: 10 },
  dirty: false,
};

let key = "";
let current: Settings = DEFAULTS;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export async function initSettings(userId: string) {
  const k = `noor:settings:${userId}`;
  if (k === key) return;
  key = k;
  try { current = { ...DEFAULTS, ...JSON.parse(localStorage.getItem(k) ?? "{}") }; } catch { current = DEFAULTS; }
  emit();
  // Merge server copy unless there are unsent local edits (never silently overwrite them).
  if (userId === "guest") return; // guest: settings stay on this device
  if (!current.dirty && navigator.onLine) {
    try {
      const r = await fetch("/api/settings");
      if (r.ok) {
        const s = await r.json();
        const next: Settings = { ...current };
        if (s.prayer) Object.assign(next, { method: s.prayer.method, madhab: s.prayer.madhab, highLatitudeRule: s.prayer.highLatitudeRule, adjustments: s.prayer.adjustments ?? {} });
        if (s.preferences) Object.assign(next, { language: s.preferences.language === "ur-Latn" ? "ur-Latn" : "en", onboarded: !!s.preferences.onboarded, interests: Array.isArray(s.preferences.interests) ? s.preferences.interests : [], theme: s.preferences.theme, fontScale: s.preferences.fontScale, reduceMotion: s.preferences.reduceMotion, hijriAdjustment: s.preferences.hijriAdjustment, calendarConvention: s.preferences.calendarConvention === "civil" ? "civil" : "umalqura", occasionPopups: s.preferences.occasionPopups !== false, occasionLeadDays: typeof s.preferences.occasionLeadDays === "number" ? s.preferences.occasionLeadDays : 3 });
        if (s.profile?.displayName) next.displayName = s.profile.displayName;
        if (s.notifications) next.notify = { ...next.notify, prayer: s.notifications.prayer, suhoor: s.notifications.suhoor, iftar: s.notifications.iftar, quran: s.notifications.quran, worship: s.notifications.worship, lastTenNights: s.notifications.lastTenNights, prayerLead: s.notifications.prayerLeadMinutes, suhoorLead: s.notifications.suhoorLeadMinutes, iftarLead: s.notifications.iftarLeadMinutes };
        current = next; localStorage.setItem(k, JSON.stringify(current)); emit();
      }
    } catch { /* offline: keep local */ }
  } else if (current.dirty) void pushSettings();
}

export async function pushSettings(): Promise<boolean> {
  const s = current;
  if (key.endsWith(":guest")) return true;
  try {
    const r = await fetch("/api/settings", {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        profile: { displayName: s.displayName || null },
        preferences: { language: s.language, onboarded: s.onboarded, interests: s.interests, theme: s.theme, fontScale: s.fontScale, reduceMotion: s.reduceMotion, hijriAdjustment: s.hijriAdjustment, calendarConvention: s.calendarConvention, occasionPopups: s.occasionPopups, occasionLeadDays: s.occasionLeadDays },
        prayer: { method: s.method, madhab: s.madhab, highLatitudeRule: s.highLatitudeRule, adjustments: s.adjustments },
        notifications: { prayer: s.notify.prayer, suhoor: s.notify.suhoor, iftar: s.notify.iftar, quran: s.notify.quran, worship: s.notify.worship, lastTenNights: s.notify.lastTenNights, prayerLeadMinutes: s.notify.prayerLead, suhoorLeadMinutes: s.notify.suhoorLead, iftarLeadMinutes: s.notify.iftarLead },
      }),
    });
    if (r.ok) { current = { ...current, dirty: false }; localStorage.setItem(key, JSON.stringify(current)); emit(); return true; }
  } catch { /* retried later */ }
  return false;
}

export function updateSettings(patch: Partial<Settings>) {
  current = { ...current, ...patch, dirty: true };
  if (key) localStorage.setItem(key, JSON.stringify(current));
  emit();
  void pushSettings();
}

export function clearSettings() { if (key) localStorage.removeItem(key); key = ""; current = DEFAULTS; emit(); }

const subscribe = (l: () => void) => { listeners.add(l); return () => void listeners.delete(l); };
export const useSettings = () => useSyncExternalStore(subscribe, () => current, () => DEFAULTS);
export const getSettings = () => current;
