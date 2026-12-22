"use client";
import { useCallback, useMemo } from "react";
import { remove, rowsOf, upsert, useRows } from "@/client/store";
import { setLearned, useLearning } from "@/client/learning";
import type { ProphetName } from "@/content/prophet-names";
import type { Lang } from "@/i18n";

type Fav = { id: string; duaKey: string; collection?: string | null };
const favKey = (id: string) => `prophet:${id}`;

/** Favourites (duaFavorites "prophet:<id>") and learning progress (learningItems kind "prophet"), synced. */
export function useProphetState() {
  const favRows = useRows<Fav>("duaFavorites");
  const learning = useLearning("prophet");
  const favs = useMemo(() => new Set(favRows.filter((f) => f.duaKey.startsWith("prophet:")).map((f) => f.duaKey.slice(8))), [favRows]);
  const learned = useMemo(() => new Set(learning.learned.map((r) => r.itemKey)), [learning.learned]);
  const due = useMemo(() => learning.due.map((r) => r.itemKey), [learning.due]);

  const toggleFav = useCallback((id: string) => {
    const ex = (rowsOf("duaFavorites") as Fav[]).find((f) => f.duaKey === favKey(id));
    if (ex) remove("duaFavorites", ex.id);
    else upsert("duaFavorites", { duaKey: favKey(id), collection: "prophets" });
  }, []);
  const toggleLearned = useCallback((id: string, value: boolean) => setLearned("prophet", id, value), []);

  return { favs, learned, due, toggleFav, toggleLearned };
}
export type ProphetState = ReturnType<typeof useProphetState>;

/** Display name for the active language (Roman Urdu spelling when the app is in Roman Urdu). */
export const displayName = (p: ProphetName, lang: Lang) => (lang === "ur-Latn" ? p.urLatn : p.en);
