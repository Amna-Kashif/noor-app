"use client";
import { useMemo, useState } from "react";
import { remove, rowsOf, upsert, useRows } from "@/client/store";
import { shareCard } from "@/client/share";
import { useT, type Lang, type TKey } from "@/i18n";
import { ASMA_REF, type AsmaName } from "@/content/asma";
import { cx } from "@/components/ui";

export const favKey = (n: number) => `name:${n}`;

/** Favourite names, stored as duaFavorites rows with duaKey "name:<n>". */
export function useAsmaFavs() {
  const favs = useRows<{ id: string; duaKey: string }>("duaFavorites");
  return useMemo(() => new Set(favs.filter((f) => f.duaKey.startsWith("name:")).map((f) => Number(f.duaKey.slice(5)))), [favs]);
}
export function toggleFav(n: number) {
  const ex = rowsOf("duaFavorites").find((f) => f.duaKey === favKey(n));
  if (ex) remove("duaFavorites", ex.id);
  else upsert("duaFavorites", { duaKey: favKey(n), collection: "asma" });
}

/** The meaning in the active language (Roman Urdu is an unreviewed draft — pair with <DraftNote />). */
export const meaningOf = (a: AsmaName, lang: Lang) => (lang === "ur-Latn" ? a.ur : a.en);

const PROMPTS: TKey[] = ["asma.reflect1", "asma.reflect2", "asma.reflect3", "asma.reflect4"];
/** Editorial, generic reflection prompt — rotates deterministically, takes the meaning as a parameter. */
export const promptKey = (i: number): TKey => PROMPTS[((i % PROMPTS.length) + PROMPTS.length) % PROMPTS.length];

export function FavButton({ a, isFav, className }: { a: AsmaName; isFav: boolean; className?: string }) {
  const { t } = useT();
  const name = a.translit.trim();
  return (
    <button type="button" onClick={(e) => { e.stopPropagation(); toggleFav(a.n); }} aria-pressed={isFav}
      aria-label={isFav ? t("asma.favRemove", { name }) : t("asma.favAdd", { name })}
      className={cx("grid min-h-11 min-w-11 place-items-center rounded-xl text-xl hover:bg-surface-2", isFav ? "text-gold" : "text-muted", className)}>
      <span aria-hidden>{isFav ? "★" : "☆"}</span>
    </button>
  );
}

export function ShareButton({ a }: { a: AsmaName }) {
  const { t } = useT();
  const [state, setState] = useState<"idle" | "busy" | "shared" | "downloaded" | "error">("idle");
  const go = async () => {
    setState("busy");
    try {
      // The card carries the sourced English meaning only (the Roman Urdu draft is unreviewed).
      const r = await shareCard({ arabic: a.arabic, title: a.translit.trim(), lines: [a.en], reference: ASMA_REF, footer: "Noor · 99 Names" }, `asma-${a.n}`);
      setState(r === "cancelled" ? "idle" : r);
    } catch { setState("error"); }
  };
  return (
    <span className="inline-flex flex-col">
      <button type="button" onClick={go} disabled={state === "busy"}
        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line px-4 text-sm font-semibold hover:bg-surface-2 disabled:opacity-50">
        {state === "busy" ? t("asma.sharing") : t("asma.shareCard")}
      </button>
      <span aria-live="polite" className={cx("mt-1 text-xs", state === "error" ? "text-danger" : "text-muted")}>
        {state === "shared" ? t("asma.shared") : state === "downloaded" ? t("asma.downloaded") : state === "error" ? t("asma.shareError") : ""}
      </span>
    </span>
  );
}

/** Small label separating sourced from editorial text. */
export function Tag({ kind }: { kind: "sourced" | "editorial" }) {
  const { t } = useT();
  return (
    <span className={cx("inline-block rounded-full px-2 py-0.5 text-[11px] font-medium", kind === "sourced" ? "bg-primary-soft text-primary" : "bg-gold-soft/60 text-muted")}>
      {kind === "sourced" ? t("common.sourced") : t("common.editorial")}
    </span>
  );
}
