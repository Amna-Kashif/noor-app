"use client";
import Link from "next/link";
import { Card, cx } from "@/components/ui";
import { refLabel, type ProphetName } from "@/content/prophet-names";
import { pick, useT } from "@/i18n";

export function Star({ on, className }: { on: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden fill={on ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
      <path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z" />
    </svg>
  );
}

export function FavButton({ on, name, onToggle, className }: { on: boolean; name: string; onToggle: () => void; className?: string }) {
  const { t } = useT();
  return (
    <button type="button" onClick={onToggle} aria-pressed={on} aria-label={t(on ? "prophets.unfav" : "prophets.fav", { name })}
      className={cx("grid h-11 w-11 shrink-0 place-items-center rounded-full transition-colors hover:bg-surface-2", on ? "text-gold" : "text-muted", className)}>
      <Star on={on} className="h-5 w-5" />
    </button>
  );
}

/** The three forms of a prophet's name. */
export function NameForms({ p, large = false }: { p: ProphetName; large?: boolean }) {
  const { t } = useT();
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h3 className={cx("font-display font-semibold leading-tight", large ? "text-2xl" : "text-lg")}>{p.en}</h3>
        <p className="text-sm text-muted"><span className="sr-only">{t("prophets.romanUrdu")}: </span><span lang="ur-Latn">{p.urLatn}</span></p>
      </div>
      <p lang="ar" dir="rtl" className={cx("arabic shrink-0 leading-none text-gold", large ? "text-5xl" : "text-3xl")}>
        <span className="sr-only">{t("prophets.arabic")}: </span>{p.arabic}
      </p>
    </div>
  );
}

export function ProphetCard({ p, fav, learned, onFav, onLessons, onLearned }: {
  p: ProphetName; fav: boolean; learned: boolean; onFav: () => void; onLessons: () => void; onLearned: (v: boolean) => void;
}) {
  const { t, lang } = useT();
  return (
    <Card className="flex h-full flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium uppercase tracking-wide text-primary">{t("prophets.order", { n: p.order })}</span>
        <div className="flex items-center gap-1">
          {learned && <span className="rounded-full bg-primary-soft px-2 py-0.5 text-xs font-medium text-primary">{t("prophets.learned")}</span>}
          <FavButton on={fav} name={p.en} onToggle={onFav} className="-mr-2" />
        </div>
      </div>
      <NameForms p={p} />
      <div>
        <p className="text-sm font-medium text-primary">{pick(p.title, lang)}</p>
        <p className="mt-1 line-clamp-3 text-sm leading-relaxed text-muted">{pick(p.hook, lang)}</p>
      </div>
      <div>
        <p className="mb-1 text-xs font-medium text-muted">{t("prophets.refs")}</p>
        <ul className="flex flex-wrap gap-1.5">
          {p.refs.map((r) => (
            <li key={refLabel(r)}>
              <Link href={`/quran/${r.surah}#a${r.from}`} title={pick(r.note, lang)}
                className="inline-flex min-h-8 items-center rounded-full border border-line px-2.5 text-xs tabular-nums text-ink hover:border-gold">{refLabel(r)}</Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-auto grid grid-cols-2 gap-2 pt-1">
        <button type="button" onClick={onLessons} className="min-h-11 rounded-xl bg-primary-soft px-3 text-sm font-semibold text-primary hover:brightness-95">{t("prophets.lessons")}</button>
        <Link href={`/stories/${p.storyId}`} className="inline-flex min-h-11 items-center justify-center rounded-xl border border-line px-3 text-sm font-semibold hover:bg-surface-2">{t("prophets.readStory")}</Link>
        <button type="button" onClick={() => onLearned(!learned)} aria-pressed={learned}
          className={cx("col-span-2 min-h-11 rounded-xl px-3 text-sm font-semibold", learned ? "border border-primary/40 text-primary" : "bg-primary text-primary-ink hover:brightness-110")}>
          {learned ? t("prophets.learned") : t("prophets.markLearned")}
        </button>
      </div>
    </Card>
  );
}
