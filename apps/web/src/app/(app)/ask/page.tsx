"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { DraftNote, LangSwitch } from "@/components/LangSwitch";
import { QuranPassage } from "@/components/QuranPassage";
import { Card, PageHeader, cx, inputCls } from "@/components/ui";
import type { AskSource } from "@/content/ask-retrieve";
import { useT, type TKey } from "@/i18n";

interface Turn { role: "user" | "assistant"; content: string; sources?: AskSource[]; note?: string; error?: boolean }
const SUGGESTIONS: TKey[] = ["ask.s1", "ask.s2", "ask.s3", "ask.s4", "ask.s5", "ask.s6"];

function SourceCard({ s }: { s: AskSource }) {
  const { t } = useT();
  if (s.kind === "quran-dua") return (
    <li className="rounded-xl border border-line bg-surface p-3">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">{t("ask.kindDua")} · {s.surah}:{s.from}{s.to > s.from ? `–${s.to}` : ""}</p>
      <p className="font-display mt-1 text-base font-semibold">{s.title}</p>
      <p className="mt-1 text-xs text-muted">{t("ask.whenToSay")}: {s.when}</p>
      <div className="mt-2"><QuranPassage surah={s.surah} from={s.from} to={s.to} /></div>
    </li>
  );
  if (s.kind === "dhikr") return (
    <li className="rounded-xl border border-line bg-surface p-3">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">{t("ask.kindDhikr")}</p>
      <p className="font-display mt-1 text-base font-semibold">{s.title}</p>
      {s.arabic && <p lang="ar" className="arabic mt-2 text-2xl leading-loose">{s.arabic}</p>}
      {s.quran?.map((q) => <div key={`${q.surah}:${q.from}`} className="mt-2"><QuranPassage surah={q.surah} from={q.from} to={q.to} /></div>)}
      {s.transliteration && <p className="mt-2 text-sm italic text-muted">{s.transliteration}</p>}
      <p className="mt-2 text-sm"><span className="font-medium">{t("ask.meaning")}: </span>{s.translation}</p>
      <p className="mt-1 text-xs text-muted">{t("ask.reference")}: {s.reference} · {t("ask.grading")}: {s.grading}</p>
    </li>
  );
  return (
    <li className="rounded-xl border border-dashed border-line bg-surface p-3">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">{t("ask.kindPage")}</p>
      <p className="mt-1 text-sm font-medium">{s.title}</p>
      {s.subtitle && <p className="text-xs text-muted">{s.subtitle}</p>}
    </li>
  );
}

export default function AskPage() {
  const { t, lang } = useT();
  const [turns, setTurns] = useState<Turn[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [turns, busy]);

  async function ask(q: string) {
    const question = q.trim().slice(0, 1200);
    if (!question || busy) return;
    const history = [...turns, { role: "user" as const, content: question }];
    setTurns(history);
    setText("");
    setBusy(true);
    try {
      const res = await fetch("/api/ask", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ lang: lang === "ur-Latn" ? "ur-Latn" : "en", messages: history.slice(-10).map((m) => ({ role: m.role, content: m.content })) }),
      });
      const j = await res.json().catch(() => ({}));
      if (res.status === 429) setTurns([...history, { role: "assistant", content: t("ask.rateLimited"), error: true }]);
      else if (j.configured === false) setTurns([...history, { role: "assistant", content: t("ask.notConfigured"), sources: j.sources ?? [] }]);
      else if (!j.answer) setTurns([...history, { role: "assistant", content: j.error ?? t("ask.error"), sources: j.sources ?? [], error: true }]);
      else setTurns([...history, { role: "assistant", content: j.answer, sources: j.sources ?? [], note: j.arabicRemoved ? t("ask.arabicRemoved") : undefined }]);
    } catch {
      setTurns([...history, { role: "assistant", content: t("ask.error"), error: true }]);
    } finally { setBusy(false); }
  }

  return (
    <>
      <PageHeader title={t("ask.title")} subtitle={t("ask.subtitle")} action={<LangSwitch />} />
      {lang !== "en" && <DraftNote className="mb-3" />}
      <p role="note" className="mb-4 rounded-xl border border-gold/50 bg-gold-soft/40 px-3 py-2 text-xs text-muted">{t("ask.disclaimer")}</p>

      {turns.length === 0 && (
        <section aria-labelledby="sugg-h" className="mb-4">
          <h2 id="sugg-h" className="mb-2 text-sm font-semibold">{t("ask.suggestionsTitle")}</h2>
          <ul className="flex flex-wrap gap-2">{SUGGESTIONS.map((k) => <li key={k}><button type="button" onClick={() => ask(t(k))} className="min-h-11 rounded-full border border-line bg-surface px-4 text-sm hover:bg-surface-2">{t(k)}</button></li>)}</ul>
        </section>
      )}

      <div role="log" aria-live="polite" aria-label={t("ask.title")} className="space-y-4">
        <AnimatePresence initial={false}>
          {turns.map((m, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className={cx("flex", m.role === "user" ? "justify-end" : "justify-start")}>
              <div className={cx("max-w-full sm:max-w-[85%]", m.role === "user" ? "rounded-2xl rounded-ee-sm bg-primary px-4 py-3 text-primary-ink" : "w-full")}>
                {m.role === "user" ? <p className="whitespace-pre-wrap text-sm">{m.content}</p> : (
                  <Card className={cx("p-4", m.error && "border-danger/50")}>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">{t("ask.assistant")}</p>
                    <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed">{m.content}</p>
                    {m.note && <p className="mt-2 text-xs text-muted">{m.note}</p>}
                    {m.sources && (
                      <div className="mt-3">
                        <h3 className="text-xs font-semibold">{t("ask.sourcesTitle")}</h3>
                        {m.sources.length ? <ul className="mt-2 space-y-2">{m.sources.map((s) => <SourceCard key={s.id} s={s} />)}</ul> : <p className="mt-1 text-xs text-muted">{t("ask.noSources")}</p>}
                        {m.sources.length > 0 && <p className="mt-2 flex flex-wrap gap-3 text-xs">{[...new Map(m.sources.map((s) => [s.href, s])).values()].map((s) => <Link key={s.href} href={s.href} className="inline-flex min-h-11 items-center font-semibold text-primary underline">{t("ask.openPage")}: {s.href}</Link>)}</p>}
                      </div>
                    )}
                  </Card>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {busy && <p role="status" className="animate-pulse text-sm text-muted">{t("ask.sending")}</p>}
        <div ref={end} />
      </div>

      <form onSubmit={(e) => { e.preventDefault(); void ask(text); }} className="sticky bottom-20 z-10 mt-4 flex gap-2 rounded-2xl border border-line bg-surface p-2 shadow-[var(--shadow)] lg:bottom-4">
        <label className="sr-only" htmlFor="ask-q">{t("ask.label")}</label>
        <input id="ask-q" value={text} onChange={(e) => setText(e.target.value)} maxLength={1200} placeholder={t("ask.placeholder")} autoComplete="off" className={cx(inputCls, "border-0 bg-transparent")} />
        <button type="submit" disabled={busy || !text.trim()} className="min-h-11 shrink-0 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-ink hover:brightness-110 disabled:opacity-50">{t("ask.send")}</button>
      </form>
      <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-muted">
        <span>{t("ask.privacy")}</span>
        {turns.length > 0 && <button type="button" onClick={() => setTurns([])} className="min-h-11 shrink-0 font-semibold text-primary">{t("ask.clear")}</button>}
      </div>
    </>
  );
}
