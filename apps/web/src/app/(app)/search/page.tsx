"use client";
import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";
import { useMounted } from "@/client/hooks";
import { useRows, type Row } from "@/client/store";
import { passageHref, parsePassageKey } from "@/client/tafseer-passages";
import { Card, PageHeader, Skeleton, cx, inputCls } from "@/components/ui";
import { LangSwitch } from "@/components/LangSwitch";
import { buildIndex, searchIndex, type SearchKind } from "@/content/search-index";
import { useT, type TKey } from "@/i18n";

const KIND_KEY: Record<SearchKind, TKey> = { surah: "search.kindSurah", tafseer: "search.kindTafseer", dua: "search.kindDua", story: "search.kindStory", name: "search.kindName", prophet: "search.kindProphet", hadith: "search.kindHadith", calendar: "search.kindCalendar" };
interface Fav extends Row { duaKey: string; collection?: string | null }

function savedLink(k: string): { href: string; label: string } {
  const i = k.indexOf(":"); const pre = i > 0 ? k.slice(0, i) : "";
  const rest = k.slice(i + 1);
  if (pre === "name") return { href: "/asma-ul-husna", label: `#${rest}` };
  if (pre === "prophet") return { href: "/stories/learn", label: rest };
  if (pre === "story") return { href: `/stories/${rest}`, label: rest };
  if (pre === "hadith") return { href: "/ahadees", label: rest };
  if (pre === "tafseer") { const p = parsePassageKey(rest); return p ? { href: passageHref(p.surah, p.from, p.to), label: rest } : { href: "/tafseer", label: rest }; }
  return { href: "/duas", label: k };
}

export default function SearchPage() {
  const mounted = useMounted();
  const { t, lang } = useT();
  const [q, setQ] = useState("");
  const [kind, setKind] = useState<SearchKind | "all">("all");
  const dq = useDeferredValue(q);
  const favs = useRows<Fav>("duaFavorites");
  const index = useMemo(() => buildIndex(lang), [lang]);
  const hits = useMemo(() => (dq.trim().length >= 2 ? searchIndex(index, dq, 200) : []), [index, dq]);
  const shown = kind === "all" ? hits : hits.filter((h) => h.kind === kind);
  const kinds = [...new Set(hits.map((h) => h.kind))];
  if (!mounted) return <Skeleton className="h-96" />;

  return (
    <>
      <PageHeader title={t("search.title")} subtitle={t("search.subtitle")} action={<LangSwitch />} />
      <div role="search" className="space-y-4">
        <label className="block"><span className="sr-only">{t("search.label")}</span>
          <input type="search" autoFocus value={q} onChange={(e) => { setQ(e.target.value); setKind("all"); }} placeholder={t("search.placeholder")} className={cx(inputCls, "!min-h-12 text-base")} /></label>
        {dq.trim().length < 2 ? <p className="text-sm text-muted">{t("search.hint")}</p> : (
          <>
            <div className="flex flex-wrap gap-2" role="group">
              <button type="button" aria-pressed={kind === "all"} onClick={() => setKind("all")} className={cx("min-h-9 rounded-full border px-3 text-sm", kind === "all" ? "border-primary bg-primary text-primary-ink" : "border-line text-muted")}>{t("search.all")} · {hits.length}</button>
              {kinds.map((k) => <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)} className={cx("min-h-9 rounded-full border px-3 text-sm", kind === k ? "border-primary bg-primary text-primary-ink" : "border-line text-muted")}>{t(KIND_KEY[k])}</button>)}
            </div>
            <p className="text-sm text-muted" role="status" aria-live="polite">{shown.length ? t("search.results", { n: shown.length }) : t("search.none", { q: dq })}</p>
            <ul className="grid gap-2 sm:grid-cols-2">
              {shown.slice(0, 80).map((h) => (
                <li key={h.id}><Link href={h.href} className="block min-h-14 rounded-2xl border border-line bg-surface p-3 hover:bg-surface-2">
                  <span className="text-[11px] font-medium uppercase tracking-wider text-gold">{t(KIND_KEY[h.kind])}</span>
                  <span className="block font-medium">{h.title}</span>
                  {h.subtitle && <span className="line-clamp-2 block text-sm text-muted">{h.subtitle}</span>}
                </Link></li>
              ))}
            </ul>
          </>
        )}
      </div>
      <Card className="mt-8 space-y-2">
        <h2 className="font-display text-lg font-semibold">{t("search.saved")}</h2>
        {favs.length === 0 ? <p className="text-sm text-muted">{t("search.savedNone")}</p> : (
          <ul className="flex flex-wrap gap-2">{favs.map((f) => { const l = savedLink(f.duaKey); return <li key={f.id}><Link href={l.href} className="inline-flex min-h-10 items-center rounded-full border border-line px-3 text-sm hover:bg-surface-2">★ {l.label}</Link></li>; })}</ul>
        )}
      </Card>
      <p className="mt-6 text-xs text-muted">{t("search.scope")}</p>
    </>
  );
}
