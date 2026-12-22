"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { useMounted } from "@/client/hooks";
import { touch, useLearning } from "@/client/learning";
import { ARABIC, useEdition } from "@/client/quran";
import { shareCard } from "@/client/share";
import { TAFSIRS } from "@/client/tafsir";
import {
  editionName, findPassageIndex, formatRef, parseRangeSlug, passageHref, passageKey, readEditionPref, shareSlice, usePassages, writeEditionPref, type Range,
} from "@/client/tafseer-passages";
import { surahMeta, type SurahMeta } from "@/client/tafseer-surahs";
import { lessonFor } from "@/content/lessons";
import { LangSwitch } from "@/components/LangSwitch";
import { Bullets, EditorialBox, LearnedPanel, QuizCard, ReflectionBox, hasOwnText } from "@/components/tafseer/LessonParts";
import { TafseerText } from "@/components/tafseer/TafseerText";
import { SAHIH, Translation } from "@/components/tafseer/Translation";
import { ArabicAyahs, BookmarkButton, ProgressBar, Step, sliceAyahs } from "@/components/tafseer/parts";
import { Button, Empty, Skeleton } from "@/components/ui";
import { pick, useT } from "@/i18n";

export default function TafseerPassagePage() {
  const mounted = useMounted();
  const { t } = useT();
  const { surah: sp, passage: pp } = useParams<{ surah: string; passage: string }>();
  const surah = /^\d+$/.test(sp ?? "") ? Number(sp) : NaN;
  const meta = surahMeta(surah);
  const req = parseRangeSlug(pp);
  if (!mounted) return <div className="space-y-3"><Skeleton className="h-28" />{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-16" />)}</div>;
  if (!meta) return <Empty title={t("tafseer.invalidSurah")} body={t("tafseer.invalidSurahBody")} action={<Link href="/tafseer" className="inline-flex min-h-11 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-ink">{t("tafseer.allSurahs")}</Link>} />;
  if (!req || req.to > meta.ayahs) {
    return <Empty title={t("tafseer.invalidPassage")} body={t("tafseer.invalidPassageBody", { name: meta.name, n: meta.ayahs })} action={<Link href={`/tafseer/${surah}`} className="inline-flex min-h-11 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-ink">{t("tafseer.passages")}</Link>} />;
  }
  return <PassageResolver key={`${surah}:${pp}`} meta={meta} req={req} />;
}

/** "/tafseer/2/255" (a single ayah) resolves to the passage that contains it; ranges are shown as given. */
function PassageResolver({ meta, req }: { meta: SurahMeta; req: Range & { single: boolean } }) {
  const router = useRouter();
  const list = usePassages(meta.number);
  const containing = list.data ? list.data.passages[findPassageIndex(list.data.passages, req.from)] : undefined;
  const pending = req.single && !!containing && (containing.from !== req.from || containing.to !== req.to);
  useEffect(() => {
    if (pending && containing) router.replace(passageHref(meta.number, containing.from, containing.to));
  }, [pending, containing, router, meta.number]);
  if (req.single && list.loading) return <div className="space-y-3"><Skeleton className="h-28" /><Skeleton className="h-16" /></div>;
  if (pending) return <div className="space-y-3"><Skeleton className="h-28" /><Skeleton className="h-16" /></div>;
  return <PassageLesson meta={meta} from={req.from} to={req.to} passages={list.data?.passages ?? null} />;
}

type StepDef = { id: string; title: string; body: ReactNode; badge?: ReactNode };

function PassageLesson({ meta, from, to, passages }: { meta: SurahMeta; from: number; to: number; passages: Range[] | null }) {
  const { t, lang } = useT();
  const surah = meta.number;
  const key = passageKey(surah, from, to);
  const learning = useLearning("tafseer");
  const learned = learning.get("tafseer", key)?.status === "learned";
  const lesson = lessonFor(surah, from, to);
  const [edition, setEdition] = useState(() => readEditionPref(TAFSIRS.map((x) => x.id)));
  const ar = useEdition(ARABIC);
  const en = useEdition(SAHIH);
  const [shareState, setShareState] = useState<"idle" | "busy" | "shared" | "downloaded" | "failed">("idle");

  // reading position ("continue learning") — never downgrades a learned passage
  useEffect(() => { touch("tafseer", key); }, [key]);

  const exact = passages?.some((p) => p.from === from && p.to === to) ?? true;
  const iFrom = passages ? findPassageIndex(passages, from) : -1;
  const iTo = passages ? findPassageIndex(passages, to) : -1;
  const prev = passages && iFrom > 0 ? passages[iFrom - 1] : undefined;
  const next = passages && iTo >= 0 && iTo < passages.length - 1 ? passages[iTo + 1] : undefined;

  const draft = (v: Parameters<typeof hasOwnText>[0]) => hasOwnText(v, lang);

  const steps: StepDef[] = [
      { id: "arabic", title: t("tafseer.stepArabic"), body: <ArabicAyahs surah={surah} from={from} to={to} /> },
      { id: "translation", title: t("tafseer.stepTranslation"), body: <Translation surah={surah} from={from} to={to} /> },
      { id: "explanation", title: t("tafseer.stepExplanation"), body: <TafseerText surah={surah} from={from} to={to} edition={edition} onEdition={(id) => { setEdition(id); writeEditionPref(id); }} /> },
  ];
  if (lesson) {
      steps.push(
        { id: "why", title: t("tafseer.stepWhy"), body: <EditorialBox draft={draft(lesson.why)}><p className="leading-8">{pick(lesson.why, lang)}</p>{(lesson.from !== from || lesson.to !== to) && <p className="mt-3 text-xs text-muted">{t("tafseer.lessonCovers", { range: formatRef(lesson.surah, lesson.from, lesson.to) })}</p>}</EditorialBox> },
        { id: "learn", title: t("tafseer.stepLearn"), body: <EditorialBox draft={draft(lesson.learn)}><Bullets items={pick(lesson.learn, lang)} /></EditorialBox> },
        { id: "apply", title: t("tafseer.stepApply"), body: <EditorialBox draft={draft(lesson.apply)}><Bullets items={pick(lesson.apply, lang)} /></EditorialBox> },
        { id: "reflect", title: t("tafseer.stepReflect"), body: <ReflectionBox surah={surah} from={from} to={to} prompt={pick(lesson.reflect, lang)} draft={draft(lesson.reflect)} /> },
      );
      if (lesson.quiz) steps.push({ id: "quiz", title: t("tafseer.stepQuiz"), body: <QuizCard q={lesson.quiz} /> });
    } else {
      steps.push(
        { id: "summary", title: t("tafseer.stepSummary"), body: <p role="status" className="rounded-2xl border border-dashed border-line p-4 text-sm text-muted">{t("tafseer.noLesson")}</p> },
        { id: "reflect", title: t("tafseer.stepReflect"), body: <ReflectionBox surah={surah} from={from} to={to} prompt={null} draft={false} /> },
      );
    }
    steps.push({ id: "learned", title: t("tafseer.stepLearned"), body: <LearnedPanel surah={surah} from={from} to={to} learned={learned} /> });

  const [open, setOpen] = useState<Set<string>>(() => new Set(["arabic", "translation", "explanation"]));
  const [seen, setSeen] = useState<Set<string>>(() => new Set(["arabic", "translation", "explanation"]));
  const toggle = (id: string) => {
    setOpen((o) => { const n = new Set(o); if (n.has(id)) n.delete(id); else n.add(id); return n; });
    setSeen((s) => (s.has(id) ? s : new Set(s).add(id)));
  };
  const allOpen = steps.every((s) => open.has(s.id));
  const setAll = () => {
    if (allOpen) setOpen(new Set());
    else { const ids = steps.map((s) => s.id); setOpen(new Set(ids)); setSeen(new Set(ids)); }
  };
  const seenN = steps.filter((s) => seen.has(s.id)).length;

  async function share() {
    const a = sliceAyahs(ar.data, surah, from, to);
    if (!a?.length) return;
    setShareState("busy");
    try {
      const shown = shareSlice(a);
      const last = shown[shown.length - 1].numberInSurah;
      const tr = sliceAyahs(en.data, surah, from, last);
      const r = await shareCard({
        title: `Surah ${meta.name}`,
        arabic: shown.map((x) => x.text).join(" "),
        lines: tr?.length ? [tr.map((x) => x.text).join(" ")] : [],
        reference: `Quran ${formatRef(surah, from, last)} · Saheeh International · Tafseer: ${editionName(edition)}`,
        footer: "Noor · Tafseer",
      }, `noor-tafseer-${surah}-${from}-${last}`);
      setShareState(r === "cancelled" ? "idle" : r);
    } catch { setShareState("failed"); }
  }
  const shareLabel = { idle: t("tafseer.shareCard"), busy: t("tafseer.sharing"), shared: t("tafseer.shared"), downloaded: t("tafseer.downloaded"), failed: t("tafseer.shareFailed") }[shareState];

  return (
    <div className="mx-auto max-w-3xl">
      <nav aria-label="Breadcrumb" className="mb-3 flex flex-wrap items-center justify-between gap-3 text-sm">
        <Link href={`/tafseer/${surah}`} className="inline-flex min-h-11 items-center gap-1 text-muted hover:text-ink"><span aria-hidden>←</span> {meta.name} · {t("tafseer.passages")}</Link>
        <LangSwitch />
      </nav>

      <header className="mb-4 rounded-[var(--radius-card)] border border-line bg-surface p-5 shadow-[var(--shadow)]">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold">
          {t("tafseer.title")}{passages && iFrom >= 0 && exact ? ` · ${t("tafseer.passageOf", { a: iFrom + 1, b: passages.length })}` : ""}
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight">{t("tafseer.surahLabel", { name: meta.name })}</h1>
        <p className="text-muted">{t("tafseer.ayahRange", { range: formatRef(surah, from, to) })} · {meta.meaning}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <BookmarkButton surah={surah} from={from} to={to} />
          <Button variant="ghost" onClick={share} disabled={shareState === "busy" || !ar.data} aria-live="polite">{shareLabel}</Button>
        </div>
        {!exact && <p role="note" className="mt-3 rounded-xl bg-gold-soft/40 px-3 py-2 text-xs text-muted">{t("tafseer.customRange", { range: formatRef(surah, from, to) })}</p>}
        <div className="mt-4 space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
            <span>{t("tafseer.stepsProgress", { a: seenN, b: steps.length })}</span>
            <button type="button" onClick={setAll} aria-expanded={allOpen} className="min-h-11 rounded-lg px-2 text-sm font-semibold text-primary hover:bg-surface-2">{allOpen ? t("tafseer.collapseAll") : t("tafseer.expandAll")}</button>
          </div>
          <ProgressBar value={seenN / steps.length} label={t("tafseer.stepsProgress", { a: seenN, b: steps.length })} />
        </div>
      </header>

      <div className="space-y-3">
        {steps.map((s, i) => (
          <Step key={s.id} id={`step-${s.id}`} n={i + 1} title={s.title} open={open.has(s.id)} onToggle={() => toggle(s.id)}
            badge={s.id === "learned" && learned ? <span className="rounded-full bg-ok/15 px-2 py-0.5 text-xs font-semibold text-ok">{t("tafseer.learnedBadge")}</span> : undefined}>
            {s.body}
          </Step>
        ))}
      </div>

      {lesson?.related && lesson.related.length > 0 && (
        <section aria-labelledby="tf-related" className="mt-6">
          <h2 id="tf-related" className="mb-2 font-display text-lg font-semibold">{t("tafseer.related")}</h2>
          <ul className="flex flex-wrap gap-2">
            {lesson.related.filter((r) => surahMeta(r.surah)).map((r) => (
              <li key={`${r.surah}:${r.from}-${r.to}`}>
                <Link href={passageHref(r.surah, r.from)} className="inline-flex min-h-11 items-center rounded-full border border-line px-4 text-sm hover:border-gold/60">
                  {surahMeta(r.surah)?.name} {formatRef(r.surah, r.from, r.to)}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <nav aria-label={t("tafseer.passages")} className="mt-6 grid grid-cols-2 gap-3">
        {prev ? (
          <Link href={passageHref(surah, prev.from, prev.to)} className="flex min-h-14 flex-col justify-center rounded-2xl border border-line bg-surface px-4 py-2 hover:border-gold/60">
            <span className="text-xs text-muted">← {t("tafseer.prevPassage")}</span>
            <span className="font-medium">{formatRef(surah, prev.from, prev.to)}</span>
          </Link>
        ) : <span />}
        {next ? (
          <Link href={passageHref(surah, next.from, next.to)} className="flex min-h-14 flex-col items-end justify-center rounded-2xl border border-line bg-surface px-4 py-2 text-right hover:border-gold/60">
            <span className="text-xs text-muted">{t("tafseer.nextPassage")} →</span>
            <span className="font-medium">{formatRef(surah, next.from, next.to)}</span>
          </Link>
        ) : surah < 114 && passages ? (
          <Link href={`/tafseer/${surah + 1}`} className="flex min-h-14 flex-col items-end justify-center rounded-2xl border border-line bg-surface px-4 py-2 text-right hover:border-gold/60">
            <span className="text-xs text-muted">{t("tafseer.nextPassage")} →</span>
            <span className="font-medium">{t("tafseer.surahLabel", { name: surahMeta(surah + 1)?.name ?? surah + 1 })}</span>
          </Link>
        ) : <span />}
      </nav>
    </div>
  );
}
