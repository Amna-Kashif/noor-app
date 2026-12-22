"use client";

export function LangToggle({ lang, onChange }: { lang: "en" | "ur"; onChange: (l: "en" | "ur") => void }) {
  return (
    <div role="group" aria-label="Story language" className="inline-flex rounded-full border border-line p-0.5 text-sm">
      {([["en", "English"], ["ur", "Roman Urdu"]] as const).map(([v, l]) => (
        <button key={v} aria-pressed={lang === v} onClick={() => onChange(v)} className={`min-h-9 rounded-full px-3 ${lang === v ? "bg-primary text-primary-ink" : "text-muted"}`}>{l}</button>
      ))}
    </div>
  );
}
