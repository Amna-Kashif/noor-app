"use client";
import { useState } from "react";
import { ROMAN_URDU, useEdition } from "@/client/quran";
import { Skeleton, cx } from "@/components/ui";
import { useT } from "@/i18n";
import { StateBox, sliceAyahs } from "./parts";

export const SAHIH = "en.sahih";

/** Authentic translation of the passage: Saheeh International, or Roman Urdu (Maududi, Quran.com 831) — both real sources. */
export function Translation({ surah, from, to }: { surah: number; from: number; to: number }) {
  const { t, lang } = useT();
  const [which, setWhich] = useState<"en" | "ru">(lang === "ur-Latn" ? "ru" : "en");
  const ed = useEdition(which === "en" ? SAHIH : ROMAN_URDU);
  const ayahs = sliceAyahs(ed.data, surah, from, to);
  const opts = (lang === "ur-Latn" ? ["ru", "en"] : ["en", "ru"]) as ("en" | "ru")[];
  return (
    <div>
      <div role="group" aria-label={t("tafseer.translationLang")} className="mb-4 inline-flex rounded-full border border-line p-0.5 text-sm">
        {opts.map((o) => (
          <button key={o} type="button" aria-pressed={which === o} onClick={() => setWhich(o)}
            className={cx("min-h-10 rounded-full px-4", which === o ? "bg-primary text-primary-ink" : "text-muted hover:text-ink")}>
            {o === "en" ? t("tafseer.showEnglish") : t("tafseer.showRoman")}
          </button>
        ))}
      </div>
      {ed.error && <StateBox error={typeof navigator !== "undefined" && !navigator.onLine ? "offline" : "error"} onRetry={ed.retry} offlineText={t("tafseer.quranOffline")} errorText={t("tafseer.quranError")} />}
      {!ed.error && !ayahs && <div className="space-y-2.5" aria-busy="true"><Skeleton className="h-4" /><Skeleton className="h-4 w-5/6" /><Skeleton className="h-4 w-2/3" /></div>}
      {ayahs && (
        <ol className="max-w-prose space-y-3" lang={which === "ru" ? "ur-Latn" : "en"}>
          {ayahs.map((a) => (
            <li key={a.number} className="flex gap-3 text-[1.0625rem] leading-8">
              <span className="mt-1 grid h-7 min-w-7 shrink-0 place-items-center rounded-full bg-primary-soft text-xs font-semibold text-primary tabular-nums" aria-label={t("tafseer.ayahOne", { n: a.numberInSurah })}>{a.numberInSurah}</span>
              <span>{a.text}</span>
            </li>
          ))}
        </ol>
      )}
      <p className="mt-4 text-xs text-muted">{t("common.source")}: {which === "en" ? t("tafseer.srcSahih") : t("tafseer.srcMaududi")}</p>
    </div>
  );
}
