"use client";
import { useMemo, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ARABIC, useEdition, type QAyah } from "@/client/quran";
import { remove, upsert, useRows } from "@/client/store";
import { bookmarkKey, parseBookmarkKey, type LoadError } from "@/client/tafseer-passages";
import { Button, Skeleton, cx } from "@/components/ui";
import { useT } from "@/i18n";

/* ───────── bookmarks (duaFavorites, collection "tafseer") ───────── */

type FavRow = { id: string; duaKey: string; collection?: string | null; updatedAt?: string };
export function useTafseerBookmarks() {
  const rows = useRows<FavRow>("duaFavorites");
  return useMemo(() => {
    const list = rows.filter((r) => typeof r.duaKey === "string" && r.duaKey.startsWith("tafseer:"));
    const byKey = new Map(list.map((r) => [r.duaKey, r]));
    const items = list.map((r) => ({ row: r, ref: parseBookmarkKey(r.duaKey) })).filter((x): x is { row: FavRow; ref: NonNullable<ReturnType<typeof parseBookmarkKey>> } => !!x.ref)
      .sort((a, b) => (b.row.updatedAt ?? "").localeCompare(a.row.updatedAt ?? ""));
    return {
      items,
      has: (surah: number, from: number, to: number) => byKey.has(bookmarkKey(surah, from, to)),
      toggle: (surah: number, from: number, to: number) => {
        const k = bookmarkKey(surah, from, to);
        const ex = byKey.get(k);
        if (ex) remove("duaFavorites", ex.id);
        else upsert("duaFavorites", { duaKey: k, collection: "tafseer" });
      },
      removeId: (id: string) => remove("duaFavorites", id),
    };
  }, [rows]);
}

export function StarIcon({ filled, className = "h-5 w-5" }: { filled: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round">
      <path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z" />
    </svg>
  );
}
export function CheckIcon({ className = "h-4 w-4" }: { className?: string }) {
  return <svg viewBox="0 0 24 24" className={className} aria-hidden fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>;
}
export function Chevron({ open, className = "h-5 w-5" }: { open: boolean; className?: string }) {
  return <svg viewBox="0 0 24 24" className={cx(className, "transition-transform duration-200 motion-reduce:transition-none", open && "rotate-180")} aria-hidden fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 9l6 6 6-6" /></svg>;
}

export function BookmarkButton({ surah, from, to, compact = false }: { surah: number; from: number; to: number; compact?: boolean }) {
  const { t } = useT();
  const bm = useTafseerBookmarks();
  const on = bm.has(surah, from, to);
  const reduce = useReducedMotion();
  return (
    <button type="button" aria-pressed={on} aria-label={on ? t("tafseer.removeBookmark") : t("tafseer.bookmark")} title={on ? t("tafseer.removeBookmark") : t("tafseer.bookmark")}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); bm.toggle(surah, from, to); }}
      className={cx("inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-xl text-sm font-medium", compact ? "" : "border border-line px-3 hover:bg-surface-2", on ? "text-gold" : "text-muted hover:text-ink")}>
      <motion.span key={String(on)} initial={reduce ? false : { scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 18 }}><StarIcon filled={on} /></motion.span>
      {!compact && <span>{on ? t("common.saved") : t("common.save2")}</span>}
    </button>
  );
}

/* ───────── states ───────── */

export function StateBox({ error, onRetry, offlineText, errorText }: { error: LoadError; onRetry: () => void; offlineText: string; errorText: string }) {
  const { t } = useT();
  return (
    <div role="alert" className="rounded-2xl border border-line bg-surface-2 p-4 text-sm">
      <p className="mb-3 text-ink">{error === "offline" ? offlineText : errorText}</p>
      <Button variant="soft" onClick={onRetry}>{t("common.retry")}</Button>
    </div>
  );
}

export function ProgressBar({ value, label }: { value: number; label: string }) {
  const v = Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0));
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(v * 100)} className="h-2 w-full overflow-hidden rounded-full bg-line">
      <motion.div className="h-full rounded-full bg-gradient-to-r from-primary to-gold" initial={false} animate={{ width: `${v * 100}%` }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }} />
    </div>
  );
}

/* ───────── collapsible numbered step ───────── */

export function Step({ id, n, title, open, onToggle, badge, children }: { id: string; n: number; title: string; open: boolean; onToggle: () => void; badge?: ReactNode; children: ReactNode }) {
  const reduce = useReducedMotion();
  const [ever, setEver] = useState(open);
  if (open && !ever) setEver(true); // mount content lazily, then keep it (drafts survive collapsing)
  return (
    <section aria-labelledby={`${id}-h`} className={cx("rounded-[var(--radius-card)] border bg-surface shadow-[var(--shadow)] transition-colors", open ? "border-gold/50" : "border-line")}>
      <h2 id={`${id}-h`} className="m-0">
        <button type="button" aria-expanded={open} aria-controls={`${id}-p`} onClick={onToggle} className="flex min-h-14 w-full items-center gap-3 rounded-[var(--radius-card)] px-4 py-3 text-left hover:bg-surface-2/60">
          <span className={cx("grid h-9 w-9 shrink-0 place-items-center rounded-full font-display text-sm font-semibold tabular-nums", open ? "bg-primary text-primary-ink" : "bg-primary-soft text-primary")}>{n}</span>
          <span className="min-w-0 flex-1 font-display text-lg font-semibold leading-snug">{title}</span>
          {badge}
          <Chevron open={open} className="h-5 w-5 shrink-0 text-muted" />
        </button>
      </h2>
      <motion.div id={`${id}-p`} role="region" aria-labelledby={`${id}-h`} hidden={!open && reduce ? true : undefined} inert={!open}
        initial={false} animate={open ? { height: "auto", opacity: 1 } : { height: 0, opacity: 0 }} transition={{ duration: reduce ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="overflow-hidden">
        {ever && <div className="border-t border-line px-4 pb-5 pt-4 sm:px-5">{children}</div>}
      </motion.div>
    </section>
  );
}

/* ───────── Arabic, straight from the Quran source ───────── */

export function sliceAyahs(data: { ayahs: QAyah[] }[] | null, surah: number, from: number, to: number): QAyah[] | null {
  return data?.[surah - 1]?.ayahs.filter((a) => a.numberInSurah >= from && a.numberInSurah <= to) ?? null;
}

/** Uthmani Arabic for surah:from–to exactly as received from the Quran source (never typed by hand). */
export function ArabicAyahs({ surah, from, to }: { surah: number; from: number; to: number }) {
  const { t } = useT();
  const ar = useEdition(ARABIC);
  if (ar.error) return <StateBox error={typeof navigator !== "undefined" && !navigator.onLine ? "offline" : "error"} onRetry={ar.retry} offlineText={t("tafseer.quranOffline")} errorText={t("tafseer.quranError")} />;
  const ayahs = sliceAyahs(ar.data, surah, from, to);
  if (!ayahs) return <div className="space-y-3" aria-busy="true"><Skeleton className="h-10" /><Skeleton className="h-10 w-4/5" /><span className="sr-only">{t("common.loading")}</span></div>;
  return (
    <div>
      <p lang="ar" dir="rtl" className="arabic text-[1.7rem] leading-[2.3] sm:text-3xl sm:leading-[2.4]">
        {ayahs.map((a) => (
          <span key={a.number}>
            {a.text}
            <span lang="en" dir="ltr" className="mx-1.5 inline-grid h-7 min-w-7 place-items-center rounded-full border border-gold/60 px-1 align-middle font-sans text-xs text-gold tabular-nums" aria-label={t("tafseer.ayahOne", { n: a.numberInSurah })}>{a.numberInSurah}</span>{" "}
          </span>
        ))}
      </p>
      <p className="mt-3 text-xs text-muted">{t("tafseer.arabicSource")}</p>
    </div>
  );
}
