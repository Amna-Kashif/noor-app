"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "motion/react";
import { useMounted } from "@/client/hooks";
import { remove, rowsOf, upsert, useRows } from "@/client/store";
import { useStoryLang } from "@/client/story-lang";
import { LangToggle } from "@/components/LangToggle";
import { QuranPassage } from "@/components/QuranPassage";
import { Button, Card, Skeleton } from "@/components/ui";
import { PROPHETS, prophetById } from "@/content/prophets";
import { localize } from "@/content/prophets-ur";

const LABELS = {
  en: { all: "← All stories", of: "Prophet", story: "The story", part: "Part", duas: "Du'as of", none: "The Quran does not record a specific du'a for this prophet. Read the passages below for the story in Allah's own words.", read: "Read it in the Quran", open: "Open", lessons: "Lessons", think: "Think about it", mark: "Mark as read", marked: "✓ Marked as read", dua: "Du'a",
    foot: "Retold for Noor from what the Quran says (and authentic hadith where named). The ayahs and du'as above are loaded from the Quran text source, not typed here. The summaries and lessons would benefit from scholarly review before wide release." },
  ur: { all: "← Tamam kahaniyan", of: "Nabi", story: "Kahani", part: "Hissa", duas: "Duaein —", none: "Quran mein is Nabi ki koi khaas dua mazkoor nahin. Neeche diye gaye hawalon mein Allah ke apne alfaz mein kahani parhein.", read: "Quran mein parhein", open: "Kholein", lessons: "Sabaq", think: "Zara sochiye", mark: "Parh liya — nishan lagayen", marked: "✓ Parh li", dua: "Dua",
    foot: "Yeh kahani Noor ke liye Quran (aur jahan zikr hai wahan sahih ahadees) ki bunyad par dobara bayan ki gayi hai. Upar di gayi ayaat aur duaein Quran ke matn ke zareeye se load hoti hain, yahan likhi nahin gayin. Aam istemal se pehle kisi aalim se nazar-e-sani behtar hogi." },
} as const;

export default function StoryPage() {
  const mounted = useMounted();
  const { id } = useParams<{ id: string }>();
  const [lang, setLang] = useStoryLang();
  const p = prophetById(id);
  const favs = useRows<{ id: string; duaKey: string }>("duaFavorites");
  if (!mounted) return <Skeleton className="h-96" />;
  if (!p) return <Card className="text-center"><p>That story doesn&apos;t exist.</p><Link href="/stories" className="text-primary">Back to all stories</Link></Card>;

  const L = LABELS[lang];
  const t = localize(p, lang);
  const lc = lang === "ur" ? "ur-Latn" : "en";
  const idx = PROPHETS.findIndex((x) => x.id === p.id);
  const prev = PROPHETS[idx - 1], next = PROPHETS[idx + 1];
  const key = `story:${p.id}`;
  const isRead = favs.some((f) => f.duaKey === key);
  const toggleRead = () => { const ex = rowsOf("duaFavorites").find((f) => f.duaKey === key); if (ex) remove("duaFavorites", ex.id); else upsert("duaFavorites", { duaKey: key, collection: "story-read" }); };

  return (
    <article lang={lc}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/stories" className="inline-flex min-h-11 items-center text-sm text-primary">{L.all}</Link>
        <LangToggle lang={lang} onChange={setLang} />
      </div>
      <header className="relative mt-3 mb-6 overflow-hidden rounded-3xl bg-primary p-6 text-primary-ink sm:p-8">
        <div className="pattern pointer-events-none absolute inset-0 invert" aria-hidden />
        <div className="relative flex items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-wide opacity-80">{L.of} {idx + 1} / {PROPHETS.length}</p>
            <h1 className="font-display mt-1 text-3xl font-semibold">{p.name}</h1>
            <p className="mt-1 opacity-90">{t.title}</p>
          </div>
          <span lang="ar" className="arabic text-5xl leading-none text-gold">{p.arabic}</span>
        </div>
        <p className="font-display relative mt-4 text-lg leading-snug opacity-95">{t.hook}</p>
      </header>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <section aria-labelledby="story-h">
            <h2 id="story-h" className="font-display mb-3 text-xl font-semibold">{L.story}</h2>
            <ol className="space-y-3">
              {t.beats.map((b, i) => (
                <motion.li key={i} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }}>
                  <Card>
                    <p className="text-xs font-medium uppercase tracking-wide text-gold">{L.part} {i + 1}</p>
                    <h3 className="font-display text-lg font-semibold">{b.heading}</h3>
                    <p className="mt-1 leading-relaxed">{b.text}</p>
                  </Card>
                </motion.li>
              ))}
            </ol>
            {t.note && <p className="mt-3 rounded-xl border border-line bg-surface-2 p-3 text-sm text-muted">{t.note}</p>}
          </section>

          <section aria-labelledby="dua-h">
            <h2 id="dua-h" className="font-display mb-3 text-xl font-semibold">{L.duas} {p.name.split(" ")[0]}</h2>
            {p.duas.length === 0 ? <Card className="text-sm text-muted">{L.none}</Card> : (
              <ul className="space-y-3">
                {p.duas.map((d, i) => (
                  <li key={`${d.surah}:${d.from}`}>
                    <Card>
                      <p className="mb-2 text-xs font-medium uppercase tracking-wide text-primary">{t.duaLabel(i) ?? L.dua} · {t.duaWhen(i)}</p>
                      <QuranPassage surah={d.surah} from={d.from} to={d.to} translit />
                    </Card>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section aria-labelledby="read-h">
            <h2 id="read-h" className="font-display mb-3 text-xl font-semibold">{L.read}</h2>
            <ul className="space-y-2">
              {p.readings.map((r, i) => (
                <li key={`${r.surah}:${r.from}`} className="flex items-center justify-between gap-3 rounded-2xl border border-line p-3 text-sm">
                  <span>{t.readingNote(i)}<span className="block text-xs text-muted">{r.surah}:{r.from}{r.to > r.from ? `–${r.to}` : ""}</span></span>
                  <Link href={`/quran/${r.surah}#a${r.from}`} className="min-h-10 shrink-0 rounded-lg px-3 py-2 text-primary">{L.open}</Link>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="space-y-5">
          <Card>
            <h2 className="font-display mb-2 text-lg font-semibold">{L.lessons}</h2>
            <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed">{t.morals.map((m, i) => <li key={i}>{m}</li>)}</ul>
          </Card>
          <Card className="border-gold/60">
            <h2 className="font-display mb-1 text-lg font-semibold">{L.think}</h2>
            <p className="text-sm leading-relaxed">{t.ponder}</p>
          </Card>
          <Card>
            <Button onClick={toggleRead} variant={isRead ? "soft" : "primary"} className="w-full" aria-pressed={isRead}>{isRead ? L.marked : L.mark}</Button>
            <div className="mt-3 flex justify-between gap-2 text-sm">
              {prev ? <Link href={`/stories/${prev.id}`} className="inline-flex min-h-11 items-center text-primary">← {prev.name.split(" ")[0]}</Link> : <span />}
              {next ? <Link href={`/stories/${next.id}`} className="inline-flex min-h-11 items-center text-primary">{next.name.split(" ")[0]} →</Link> : <span />}
            </div>
          </Card>
          <Card><p className="text-xs leading-relaxed text-muted">{L.foot}</p></Card>
        </aside>
      </div>
    </article>
  );
}
