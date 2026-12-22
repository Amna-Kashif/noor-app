"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { useMounted } from "@/client/hooks";
import { useRows } from "@/client/store";
import { LangToggle } from "@/components/LangToggle";
import { Card, PageHeader, Skeleton, inputCls } from "@/components/ui";
import { useStoryLang } from "@/client/story-lang";
import { PROPHETS } from "@/content/prophets";
import { localize } from "@/content/prophets-ur";

export default function StoriesPage() {
  const mounted = useMounted();
  const [lang, setLang] = useStoryLang();
  const favs = useRows<{ id: string; duaKey: string; collection?: string | null }>("duaFavorites");
  const [q, setQ] = useState("");
  const read = useMemo(() => new Set(favs.filter((f) => f.duaKey.startsWith("story:")).map((f) => f.duaKey.slice(6))), [favs]);
  const list = useMemo(() => {
    const n = q.trim().toLowerCase();
    return PROPHETS.filter((p) => !n || [p.name, p.title, p.hook].some((s) => s.toLowerCase().includes(n)));
  }, [q]);
  if (!mounted) return <Skeleton className="h-96" />;
  const readCount = PROPHETS.filter((p) => read.has(p.id)).length;

  return (
    <>
      <PageHeader title="Stories of the Prophets" arabicTitle="قصص الأنبياء" subtitle={`${PROPHETS.length} prophets — their stories, lessons and the du'as the Quran records for them. You've read ${readCount}.`} action={<Link href="/stories/learn" className="inline-flex min-h-11 items-center rounded-xl bg-primary px-4 text-sm font-medium text-primary-ink">{lang === "ur" ? "Anbiya seekhein, yaad karein, quiz dein →" : "Learn, memorize & quiz →"}</Link>} />
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search a prophet or a theme" aria-label="Search stories" className={`${inputCls} max-w-md flex-1`} />
        <LangToggle lang={lang} onChange={setLang} />
      </div>
      {list.length === 0 && <Card className="text-center text-sm text-muted">No story matches “{q}”.</Card>}
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {list.map((p, i) => { const t = localize(p, lang); return (
          <motion.li key={p.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 8) * 0.03 }}>
            <Link href={`/stories/${p.id}`} className="block h-full">
              <Card className="h-full transition-shadow hover:shadow-[var(--shadow)]">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-display text-lg font-semibold">{p.name}</h2>
                  <span lang="ar" className="arabic text-2xl leading-none text-gold">{p.arabic}</span>
                </div>
                <p lang={lang === "ur" ? "ur-Latn" : "en"} className="mt-1 text-sm font-medium text-primary">{t.title}</p>
                <p lang={lang === "ur" ? "ur-Latn" : "en"} className="mt-2 text-sm leading-relaxed text-muted">{t.hook}</p>
                <p className="mt-3 text-xs text-muted">{p.duas.length ? `${p.duas.length} du'a${p.duas.length > 1 ? "s" : ""}` : "No du'a recorded"} · {p.beats.length} chapters{read.has(p.id) ? " · ✓ Read" : ""}</p>
              </Card>
            </Link>
          </motion.li>
        ); })}
      </ul>
    </>
  );
}
