"use client";
import { useT } from "@/i18n";
import { cx } from "@/components/ui";
import type { AsmaName } from "@/content/asma";
import { FavButton, meaningOf } from "./shared";

/** Compact grid card for one name. The whole card opens the detail sheet; the star toggles a favourite. */
export function NameTile({ a, isFav, learned, onOpen }: { a: AsmaName; isFav: boolean; learned: boolean; onOpen: () => void }) {
  const { t, lang } = useT();
  return (
    <div className={cx("group relative h-full rounded-[var(--radius-card)] border bg-surface shadow-[var(--shadow)] transition-colors hover:border-gold/70", learned ? "border-primary/40" : "border-line")}>
      <button type="button" onClick={onOpen} aria-label={t("asma.openName", { name: `${a.n}. ${a.translit.trim()} — ${a.en}` })}
        className="flex h-full w-full flex-col items-center px-4 pb-4 pt-10 text-center">
        <span lang="ar" dir="rtl" className="arabic text-4xl leading-[1.7] text-ink transition-transform group-hover:scale-105 motion-reduce:transform-none">{a.arabic}</span>
        <span className="mt-1 font-display text-base font-semibold text-primary">{a.translit.trim()}</span>
        <span lang="en" className="mt-1 text-sm text-muted">{a.en}</span>
        {lang === "ur-Latn" && <span lang="ur-Latn" className="mt-0.5 text-sm italic text-muted">{meaningOf(a, lang)}</span>}
      </button>
      <span aria-hidden className="absolute left-3 top-3 grid h-8 min-w-8 place-items-center rounded-full border border-gold/50 px-1.5 text-xs font-semibold tabular-nums text-gold">{a.n}</span>
      {learned && <span className="absolute left-1/2 top-3.5 -translate-x-1/2 rounded-full bg-primary-soft px-2 py-0.5 text-[11px] font-medium text-primary">{t("common.learned")}</span>}
      <FavButton a={a} isFav={isFav} className="absolute right-1.5 top-1.5" />
    </div>
  );
}
