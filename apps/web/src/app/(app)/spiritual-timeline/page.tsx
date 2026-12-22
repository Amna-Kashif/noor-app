"use client";
import Link from "next/link";
import { useMemo } from "react";
import { motion } from "motion/react";
import { useRows } from "@/client/store";
import { useMounted } from "@/client/hooks";
import type { PlanRow } from "@/client/occasions";
import { DraftNote, LangSwitch } from "@/components/LangSwitch";
import { Card, Empty, PageHeader, Skeleton } from "@/components/ui";
import { occasionById } from "@/content/occasions";
import { pick, useT, type TKey } from "@/i18n";

interface Ev { at: string; icon: string; title: string; body?: string; href?: string }
type R = { id: string; updatedAt?: string; learnedAt?: string | null; createdAt?: string; kind?: string; itemKey?: string; status?: string; day?: string; body?: string; score?: number; total?: number; title?: string; active?: boolean };

const fmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });
const monthFmt = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" });
const human = (k: string) => k.replace(/[-_:]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

/**
 * A private timeline of what this user has explored, learned and written. It only reads the user's own rows,
 * has no scores against other people, and never ranks. Nothing on it is public or shared.
 */
export default function TimelinePage() {
  const { t, lang } = useT();
  const mounted = useMounted();
  const plans = useRows<PlanRow>("occasionPlans");
  const learning = useRows<R>("learningItems");
  const journal = useRows<R>("journalEntries");
  const quizzes = useRows<R>("quizAttempts");
  const goals = useRows<R>("habitGoals");

  const events = useMemo(() => {
    const ev: Ev[] = [];
    for (const p of plans) {
      const o = occasionById(p.occasionKey);
      if (!o) continue;
      if (p.viewedAt) ev.push({ at: p.viewedAt, icon: "🌙", title: t("occasions.tl_occasion"), body: pick(o.title, lang), href: `/islamic-occasions/${o.id}` });
      const done = (p.checklist ?? []).filter((c) => c.done).length;
      if (done) ev.push({ at: p.updatedAt ?? p.viewedAt ?? "", icon: "✅", title: t("occasions.tl_checklist"), body: `${pick(o.title, lang)} · ${done}`, href: `/islamic-occasions/${o.id}` });
      if (p.note) ev.push({ at: p.updatedAt ?? "", icon: "📝", title: t("occasions.tl_journal"), body: p.note.slice(0, 140), href: `/islamic-occasions/${o.id}` });
    }
    for (const l of learning) if (l.status === "learned" && (l.learnedAt || l.updatedAt)) {
      ev.push({ at: (l.learnedAt ?? l.updatedAt)!, icon: "📖", title: `${t("occasions.tl_learned")}: ${t(`occasions.tl_kind_${l.kind}` as TKey)}`, body: human(l.itemKey ?? "") });
    }
    for (const j of journal) if (j.body) ev.push({ at: j.updatedAt ?? j.day ?? "", icon: "✍️", title: t("occasions.tl_journal"), body: j.body.slice(0, 140), href: "/my-journey" });
    for (const q of quizzes) ev.push({ at: q.updatedAt ?? q.day ?? "", icon: "🧠", title: t("occasions.tl_quiz"), body: `${q.kind} · ${q.score}/${q.total}`, href: "/quiz" });
    for (const g of goals) if (g.title && (g.updatedAt || g.createdAt)) ev.push({ at: (g.createdAt ?? g.updatedAt)!, icon: "🎯", title: t("occasions.tl_goal"), body: g.title, href: "/daily-goals" });
    return ev.filter((e) => e.at && !Number.isNaN(Date.parse(e.at))).sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  }, [plans, learning, journal, quizzes, goals, t, lang]);

  if (!mounted) return <div className="space-y-4"><Skeleton className="h-16" /><Skeleton className="h-64" /></div>;
  const groups = new Map<string, Ev[]>();
  for (const e of events) { const k = monthFmt.format(new Date(e.at)); groups.set(k, [...(groups.get(k) ?? []), e]); }

  return (
    <>
      <PageHeader title={t("occasions.timelineTitle")} subtitle={t("occasions.timelineSub")} action={<LangSwitch />} />
      {lang !== "en" && <DraftNote className="mb-4" />}
      {events.length === 0 ? (
        <Empty title={t("occasions.timelineTitle")} body={t("occasions.timelineEmpty")} action={<Link href="/islamic-occasions" className="inline-flex min-h-11 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-ink">{t("occasions.title")}</Link>} />
      ) : (
        <>
          <p className="mb-4 text-sm text-primary">{t("occasions.timelineEncourage")} · {t("occasions.timelineStats", { n: events.length })}</p>
          <ol className="relative ms-3 border-s-2 border-line ps-6">
            {[...groups].map(([month, list]) => (
              <li key={month} className="mb-8">
                <h2 className="font-display -ms-[34px] mb-3 inline-block rounded-full bg-surface-2 px-3 py-1 text-sm font-semibold">{month}</h2>
                <ul className="space-y-3">
                  {list.map((e, i) => (
                    <motion.li key={`${e.at}-${i}`} initial={{ opacity: 0, x: -8 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.35 }} className="relative">
                      <span aria-hidden className="absolute -start-[39px] top-4 grid h-6 w-6 place-items-center rounded-full border-2 border-line bg-surface text-xs">{e.icon}</span>
                      <Card className="p-4">
                        <p className="text-xs text-muted">{fmt.format(new Date(e.at))}</p>
                        <p className="font-medium">{e.href ? <Link href={e.href} className="inline-flex min-h-11 items-center hover:underline">{e.title}</Link> : e.title}</p>
                        {e.body && <p className="mt-0.5 text-sm text-muted">{e.body}</p>}
                      </Card>
                    </motion.li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </>
      )}
    </>
  );
}
