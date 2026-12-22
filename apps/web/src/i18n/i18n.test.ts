import { describe, expect, it } from "vitest";
import { EN, UR_LATN } from "./dictionaries";
import { LANGUAGES, hasOwn, pick, translate } from "./index";
import type { TKey } from "./types";

const flat = (d: Record<string, Record<string, string | undefined>>) => Object.entries(d).flatMap(([ns, o]) => Object.entries(o).map(([k, v]) => [`${ns}.${k}`, v as string] as const));
const ENKEYS = flat(EN);
const URKEYS = flat(UR_LATN);

describe("i18n architecture", () => {
  it("registers English as reviewed and Roman Urdu as an unreviewed draft", () => {
    expect(LANGUAGES.map((l) => l.code)).toEqual(["en", "ur-Latn"]);
    expect(LANGUAGES.find((l) => l.code === "en")!.reviewed).toBe(true);
    expect(LANGUAGES.find((l) => l.code === "ur-Latn")!.reviewed).toBe(false);
  });

  it("actually changes content when the language changes", () => {
    expect(translate("en", "nav.home")).toBe("Home");
    expect(translate("ur-Latn", "settings.language")).not.toBe(translate("en", "settings.language"));
    expect(translate("ur-Latn", "goals.p_quran")).not.toBe(translate("en", "goals.p_quran"));
  });

  it("interpolates variables", () => {
    expect(translate("en", "common.score", { a: 7, b: 10 })).toBe("Score: 7 / 10");
    expect(translate("ur-Latn", "quiz.question", { a: 2, b: 5 })).toContain("2");
  });

  it("falls back to English for missing keys and to the key itself when unknown", () => {
    expect(translate("ur-Latn", "common.appName")).toBeTruthy();
    expect(translate("en", "nope.missing" as TKey)).toBe("nope.missing");
  });

  it("never contains a key in Roman Urdu that English does not have", () => {
    const en = new Set(ENKEYS.map(([k]) => k));
    expect(URKEYS.filter(([k]) => !en.has(k)).map(([k]) => k)).toEqual([]);
  });

  it("keeps Roman Urdu in Latin letters (no Arabic script) and English free of Arabic script", () => {
    const arabic = /[؀-ۿ]/;
    expect(URKEYS.filter(([, v]) => arabic.test(v)).map(([k]) => k)).toEqual([]);
    expect(ENKEYS.filter(([, v]) => arabic.test(v)).map(([k]) => k)).toEqual([]);
  });

  it("keeps {placeholders} identical between English and Roman Urdu", () => {
    const vars = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(",");
    const en = new Map(ENKEYS);
    const bad = URKEYS.filter(([k, v]) => en.has(k) && vars(v) !== vars(en.get(k)!)).map(([k]) => k);
    expect(bad).toEqual([]);
  });

  it("has full Roman Urdu coverage for the core user-facing namespaces", () => {
    for (const ns of ["common", "nav", "onboarding", "settings", "goals", "journey", "memorize", "quiz"]) {
      const keys = ENKEYS.filter(([k]) => k.startsWith(ns + "."));
      const missing = keys.filter(([k]) => !hasOwn("ur-Latn", k)).map(([k]) => k);
      expect(missing, `missing ${ns} keys`).toEqual([]);
    }
  });

  it("picks localized content with English fallback", () => {
    expect(pick({ en: "a", "ur-Latn": "b" }, "ur-Latn")).toBe("b");
    expect(pick({ en: "a" }, "ur-Latn")).toBe("a");
  });
});
