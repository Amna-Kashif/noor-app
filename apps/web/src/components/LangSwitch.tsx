"use client";
import { updateSettings } from "@/client/settings";
import { LANGUAGES, useT } from "@/i18n";

/** The app-wide language switch (English / Roman Urdu …). Changes real content everywhere, not just labels. */
export function LangSwitch({ className = "" }: { className?: string }) {
  const { t, lang } = useT();
  return (
    <div role="group" aria-label={t("nav.language")} className={`inline-flex rounded-full border border-line p-0.5 text-sm ${className}`}>
      {LANGUAGES.map((l) => (
        <button key={l.code} type="button" aria-pressed={lang === l.code} onClick={() => updateSettings({ language: l.code })}
          className={`min-h-9 rounded-full px-3 ${lang === l.code ? "bg-primary text-primary-ink" : "text-muted hover:text-ink"}`}>{l.native}</button>
      ))}
    </div>
  );
}

/** Shown beside translated religious content while the active language's text is an unreviewed draft. */
export function DraftNote({ className = "" }: { className?: string }) {
  const { t, reviewed } = useT();
  if (reviewed) return null;
  return <p className={`rounded-xl border border-gold/50 bg-gold-soft/40 px-3 py-2 text-xs text-muted ${className}`} role="note">{t("common.draftRomanUrdu")}</p>;
}
