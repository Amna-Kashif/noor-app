"use client";
import { useSyncExternalStore } from "react";

/**
 * Hijri event reminders are a device-only preference (event ids) kept in localStorage. There is no synced entity
 * for them, and the shared notification scheduler (src/client/notify.ts) is not extended here, so a reminder
 * surfaces as an in-app "coming up" badge while the app is open — never as a push notification.
 */
const KEY = "noor:hijri-reminders:v1";
const listeners = new Set<() => void>();
let cache: string[] | null = null;
const EMPTY: string[] = [];

function read(): string[] {
  if (cache) return cache;
  try { const v = JSON.parse(localStorage.getItem(KEY) ?? "[]"); cache = Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []; }
  catch { cache = []; }
  return cache;
}

export function toggleReminder(id: string) {
  const cur = read();
  cache = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
  try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch { /* storage full: keep in memory */ }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => { listeners.add(l); return () => void listeners.delete(l); };
export const useReminders = () => useSyncExternalStore(subscribe, read, () => EMPTY);
