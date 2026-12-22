"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { QuranPassage } from "@/components/QuranPassage";
import { cx } from "@/components/ui";
import { useT, type TKey } from "@/i18n";
import { ENTRY_TYPES, sourceLabel, type EntryType, type Source } from "@/content/months";

/** Each type has a distinct colour AND a distinct glyph, so it is never told apart by colour alone. */
export const TYPE_STYLE: Record<EntryType, { cls: string; dot: string; glyph: string }> = {
  established: { cls: "bg-primary-soft text-primary border border-primary/30", dot: "bg-primary", glyph: "✓" },
  historical: { cls: "bg-gold-soft text-ink border border-gold/40", dot: "bg-gold", glyph: "◷" },
  cultural: { cls: "bg-surface-2 text-muted border border-dashed border-line", dot: "bg-muted", glyph: "○" },
  scholarlyDifference: { cls: "bg-transparent text-gold border border-gold", dot: "border-2 border-gold bg-transparent", glyph: "⇄" },
};

export const typeKey = (t: EntryType) => `islamicCalendar.type_${t}` as TKey;
export const typeDescKey = (t: EntryType) => `islamicCalendar.typeDesc_${t}` as TKey;

export function TypeTag({ type, className }: { type: EntryType; className?: string }) {
  const { t } = useT();
  const s = TYPE_STYLE[type];
  return (
    <span className={cx("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide", s.cls, className)}>
      <span aria-hidden>{s.glyph}</span>{t(typeKey(type))}
    </span>
  );
}

export function TypeDot({ type }: { type: EntryType }) {
  return <span aria-hidden className={cx("inline-block h-1.5 w-1.5 rounded-full", TYPE_STYLE[type].dot)} />;
}

export function TypeLegend({ compact = false }: { compact?: boolean }) {
  const { t } = useT();
  return (
    <div role="group" aria-label={t("islamicCalendar.legend")}>
      {!compact && <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">{t("islamicCalendar.legend")}</p>}
      <ul className={cx("grid gap-2", compact ? "grid-cols-2 sm:grid-cols-4" : "sm:grid-cols-2")}>
        {ENTRY_TYPES.map((ty) => (
          <li key={ty} className="flex items-start gap-2 text-xs text-muted">
            <TypeTag type={ty} className="shrink-0" />
            {!compact && <span className="pt-0.5">{t(typeDescKey(ty))}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Lists an entry's sources. Quran references expand into the passage, loaded from the Quran text source. */
export function SourceList({ sources }: { sources: Source[] }) {
  const { t, lang } = useT();
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div className="mt-3">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">{t("islamicCalendar.sources")}</p>
      <ul className="mt-1 flex flex-wrap gap-2">
        {sources.map((s, i) => {
          const label = sourceLabel(s, lang);
          if (s.kind !== "quran") return <li key={i} className={cx("rounded-lg px-2 py-1 text-xs", s.kind === "hadith" ? "bg-surface-2 text-ink" : "text-muted italic")}>{label}</li>;
          const k = `${s.surah}:${s.from}-${s.to}`;
          const isOpen = open === k;
          return (
            <li key={i}>
              <button type="button" onClick={() => setOpen(isOpen ? null : k)} aria-expanded={isOpen}
                className="min-h-9 rounded-lg border border-line px-2.5 text-xs font-medium text-primary hover:bg-surface-2">
                {label} · {isOpen ? t("islamicCalendar.hidePassage") : t("islamicCalendar.showPassage")}
              </button>
            </li>
          );
        })}
      </ul>
      <AnimatePresence initial={false}>
        {open && (() => {
          const s = sources.find((x) => x.kind === "quran" && `${x.surah}:${x.from}-${x.to}` === open);
          if (!s || s.kind !== "quran") return null;
          return (
            <motion.div key={open} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
              <div className="mt-3 rounded-xl border border-line bg-bg p-3">
                <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-gold">{t("common.sourced")} · Quran {s.surah}:{s.from}{s.to > s.from ? `–${s.to}` : ""}</p>
                <QuranPassage surah={s.surah} from={s.from} to={s.to} />
              </div>
            </motion.div>
          );
        })()}
      </AnimatePresence>
    </div>
  );
}
