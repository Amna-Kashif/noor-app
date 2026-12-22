"use client";
import { MotionConfig } from "motion/react";
import { useEffect } from "react";
import { initStore } from "@/client/store";
import { initSettings, useSettings } from "@/client/settings";
import { usePrayerConfig } from "@/client/hooks";
import { startScheduler, stopScheduler } from "@/client/notify";

/** Boots local-first storage for the signed-in user and applies appearance preferences. */
export function Providers({ userId, children }: { userId: string; children: React.ReactNode }) {
  const s = useSettings();
  useEffect(() => { initStore(userId); void initSettings(userId); }, [userId]);

  const cfg = usePrayerConfig();
  useEffect(() => { startScheduler(cfg, s); return stopScheduler; }, [cfg, s]);
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) void navigator.serviceWorker.register("/sw.js").catch(() => undefined);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const mq = matchMedia("(prefers-color-scheme: dark)");
    const apply = () => { root.dataset.theme = s.theme === "dark" || (s.theme === "system" && mq.matches) ? "dark" : "light"; };
    apply();
    localStorage.setItem("noor:theme", JSON.stringify(s.theme));
    mq.addEventListener("change", apply);
    root.style.setProperty("--font-scale", String(s.fontScale));
    root.dataset.reduceMotion = String(s.reduceMotion);
    root.lang = s.language;
    root.dir = "ltr"; // English and Roman Urdu are both left-to-right; Arabic text carries its own dir="rtl"
    return () => mq.removeEventListener("change", apply);
  }, [s.theme, s.fontScale, s.reduceMotion, s.language]);

  return <MotionConfig reducedMotion={s.reduceMotion ? "always" : "user"}>{children}</MotionConfig>;
}
