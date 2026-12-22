"use client";
import { useMemo, useState } from "react";
import { TAFSIRS, toBlocks, type Block } from "@/client/tafsir";
import { EDITION_INFO, editionName, formatRef, segmentsFor, useSegments } from "@/client/tafseer-passages";
import { Skeleton, cx } from "@/components/ui";
import { useT } from "@/i18n";
import { StateBox } from "./parts";

const COLLAPSED_CHARS = 1100;

/** Keep whole blocks until ~limit characters (always at least one block). */
function clip(blocks: Block[], limit: number): Block[] {
  const out: Block[] = [];
  let n = 0;
  for (const b of blocks) { if (out.length && n + b.text.length > limit) break; out.push(b); n += b.text.length; }
  return out;
}

type Part = { from: number; to: number; blocks: Block[] };
/** Collapsed view: whole blocks across parts until the character budget is used. */
function limitParts(parts: Part[], limit: number): Part[] {
  const out: Part[] = [];
  let budget = limit;
  for (const p of parts) {
    if (budget <= 0) break;
    const blocks = clip(p.blocks, budget);
    budget -= blocks.reduce((m, b) => m + b.text.length, 0);
    if (blocks.length) out.push({ ...p, blocks });
  }
  return out;
}

/**
 * The published tafseer for a passage, from the chosen edition via the Quran.com API.
 * Always shows edition + author + resource id + source. If the edition has no text here, says so (never filler).
 */
export function TafseerText({ surah, from, to, edition, onEdition }: { surah: number; from: number; to: number; edition: number; onEdition: (id: number) => void }) {
  const { t } = useT();
  const seg = useSegments(edition, surah);
  const [expanded, setExpanded] = useState(false);
  const info = EDITION_INFO[edition];
  const ur = (TAFSIRS.find((x) => x.id === edition)?.lang ?? info?.lang) === "ur";

  const parts = useMemo(() => {
    if (!seg.data) return null;
    return segmentsFor(seg.data, from, to).map((s) => ({ from: s.from, to: s.to, blocks: toBlocks(s.html) })).filter((p) => p.blocks.length);
  }, [seg.data, from, to]);

  const totalChars = parts?.reduce((n, p) => n + p.blocks.reduce((m, b) => m + b.text.length, 0), 0) ?? 0;
  const long = totalChars > COLLAPSED_CHARS * 1.25;
  const shown = expanded || !long ? parts ?? [] : limitParts(parts ?? [], COLLAPSED_CHARS);

  return (
    <div>
      <label className="mb-3 block text-sm">
        <span className="mb-1.5 block font-medium">{t("tafseer.edition")}</span>
        <select value={edition} onChange={(e) => { setExpanded(false); onEdition(Number(e.target.value)); }}
          className="min-h-11 w-full rounded-xl border border-line bg-bg px-3 text-sm text-ink focus:border-gold">
          {TAFSIRS.map((x) => <option key={x.id} value={x.id}>{x.label} — {x.hint}</option>)}
        </select>
      </label>

      <p className="mb-4 flex flex-wrap items-center gap-2 text-xs text-muted">
        <span className="rounded-full bg-primary-soft px-2.5 py-1 font-semibold text-primary">{t("tafseer.sourcedLabel")}</span>
        <span>{t("tafseer.attribution", { name: editionName(edition), author: info?.author ?? "—", id: edition })}</span>
      </p>

      {seg.error && <StateBox error={seg.error} onRetry={seg.retry} offlineText={t("tafseer.tafseerOffline")} errorText={t("tafseer.tafseerError")} />}
      {seg.loading && <div className="space-y-2.5" aria-busy="true"><Skeleton className="h-4" /><Skeleton className="h-4 w-11/12" /><Skeleton className="h-4 w-4/5" /><Skeleton className="h-4 w-2/3" /><span className="sr-only">{t("common.loading")}</span></div>}

      {parts && parts.length === 0 && (
        <div role="status" className="rounded-2xl border border-dashed border-line p-4 text-sm">
          <p className="font-medium">{t("tafseer.tafseerNone", { name: editionName(edition) })}</p>
          <p className="mt-1 text-muted">{t("tafseer.tafseerNoneBody")}</p>
        </div>
      )}

      {parts && parts.length > 0 && (
        <div lang={ur ? "ur" : "en"} dir={ur ? "rtl" : "ltr"} className={cx("max-w-prose", ur ? "arabic text-xl leading-[2.1]" : "text-[1.0625rem] leading-8")}>
          {parts.length === 1 && (parts[0].from < from || parts[0].to > to) && (
            <p dir="ltr" lang="en" className="mb-3 rounded-xl bg-gold-soft/40 px-3 py-2 font-sans text-xs text-muted">{t("tafseer.covers", { range: formatRef(surah, parts[0].from, parts[0].to) })}</p>
          )}
          {shown.map((p) => (
            <div key={`${p.from}-${p.to}`} className="mb-4 last:mb-0">
              {parts.length > 1 && <p dir="ltr" lang="en" className="mb-2 font-sans text-xs font-semibold uppercase tracking-wide text-gold">{t("tafseer.ayahRange", { range: formatRef(surah, p.from, p.to) })}</p>}
              {p.blocks.map((b, i) => b.kind === "h"
                ? <h3 key={i} className="mb-2 mt-4 font-display text-lg font-semibold text-primary first:mt-0">{b.text}</h3>
                : <p key={i} className="mb-3 last:mb-0">{b.text}</p>)}
            </div>
          ))}
          {long && (
            <button type="button" aria-expanded={expanded} onClick={() => setExpanded((v) => !v)} dir="ltr"
              className="mt-2 inline-flex min-h-11 items-center rounded-xl px-1 font-sans text-sm font-semibold text-primary underline-offset-4 hover:underline">
              {expanded ? t("tafseer.readLess") : t("tafseer.readMore")}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
