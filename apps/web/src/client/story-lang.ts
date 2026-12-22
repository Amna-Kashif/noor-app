"use client";
import { updateSettings, useSettings } from "@/client/settings";
import type { StoryLang } from "@/content/prophets-ur";

/** Story language is the app-wide language setting (English / Roman Urdu); this is a thin adapter for the stories pages. */
export function useStoryLang(): [StoryLang, (l: StoryLang) => void] {
  const s = useSettings();
  return [s.language === "ur-Latn" ? "ur" : "en", (l) => updateSettings({ language: l === "ur" ? "ur-Latn" : "en" })];
}
