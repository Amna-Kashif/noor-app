"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { dayKey, useMounted } from "@/client/hooks";
import { recordReview, useLearning, type LearnKind, type LearnRow } from "@/client/learning";
import { Button, Card, Empty, PageHeader, Skeleton } from "@/components/ui";
import { DraftNote, LangSwitch } from "@/components/LangSwitch";
import { asmaByNumber } from "@/content/asma";
import { prophetName } from "@/content/prophet-names";
import { pick, useT, type TKey } from "@/i18n";
import { BOX_MAX } from "@/lib/srs";

const KIND_KEY: Record<LearnKind, TKey> = { name: "memorize.kindName", prophet: "memorize.kindProphet", tafseer: "memorize.kindTafseer", dua: "memorize.kindDua", ayah: "memorize.kindAyah", hadith: "memorize.kindHadith", story: "memorize.kindStory" };
const hrefFor = (r: LearnRow) => r.kind === "name" ? "/asma-ul-husna" : r.kind === "prophet" ? `/stories/learn` : r.kind === "tafseer" ? `/tafseer/${r.itemKey.split(":")[0]}/${r.itemKey.split(":")[1] ?? ""}` : r.kind === "dua" ? "/duas" : r.kind === "hadith" ? "/ahadees" : r.kind === "story" ? "/stories" : "/quran";
/** Items we can quiz as flashcards from data the app already holds. */
const isCard = (r: LearnRow) => (r.kind === "name" && !!asmaByNumber(Number(r.itemKey))) || (r.kind === "prophet" && !!prophetName(r.itemKey));

function Card1({ r, shown }: { r: LearnRow; shown: boolean }) {
  const { t, lang } = useT();
  if (r.kind === "name") {
    const n = asmaByNumber(Number(r.itemKey))!;
    return (<div className="space-y-3 text-center"><p className="text-xs uppercase tracking-wider text-gold">{t("memorize.cardNameFront")}</p><p lang="ar" className="arabic text-5xl">{n.arabic}</p><p className="font-display text-xl">{n.translit}</p>{shown && <p className="rounded-xl bg-primary-soft p-3 text-primary">{lang === "ur-Latn" ? n.ur : n.en}</p>}</div>);
  }
  const p = prophetName(r.itemKey)!;
  return (<div className="space-y-3 text-center"><p className="text-xs uppercase tracking-wider text-gold">{t("memorize.cardProphetFront")}</p><p className="text-sm">{pick(p.hook, lang)}</p>{shown && <div className="rounded-xl bg-primary-soft p-3 text-primary"><p lang="ar" className="arabic text-3xl">{p.arabic}</p><p className="font-display text-lg">{lang === "ur-Latn" ? p.urLatn : p.en}</p></div>}</div>);
}

function Session({ items, onExit }: { items: LearnRow[]; onExit: () => void }) {
  const { t, lang } = useT();
  const [i, setI] = useState(0); const [shown, setShown] = useState(false); const [ok, setOk] = useState(0);
  if (i >= items.length) return (
    <Card className="space-y-3 text-center"><h2 className="font-display text-2xl font-semibold">{t("memorize.sessionDone")}</h2><p>{t("memorize.sessionResult", { a: ok, b: items.length })}</p><Button onClick={onExit}>{t("memorize.again")}</Button></Card>);
  const r = items[i];
  const answer = (correct: boolean) => { recordReview(r.kind, r.itemKey, correct); if (correct) setOk((x) => x + 1); setShown(false); setI(i + 1); };
  return (
    <Card className="space-y-5">
      <div className="flex justify-between text-sm text-muted"><span>{t("memorize.cardOf", { a: i + 1, b: items.length })}</span><button type="button" onClick={onExit} className="min-h-10 px-2 hover:text-ink">✕ {t("common.close")}</button></div>
      <div className="min-h-48 py-4"><Card1 r={r} shown={shown} /></div>
      {lang !== "en" && <DraftNote />}
      {!shown ? <Button className="w-full" onClick={() => setShown(true)}>{t("memorize.flipCard")}</Button> : (
        <div className="grid grid-cols-2 gap-3"><Button variant="ghost" onClick={() => answer(false)}>{t("memorize.didnt")}</Button><Button onClick={() => answer(true)}>{t("memorize.knew")}</Button></div>)}
    </Card>
  );
}

export default function MemorizePage() {
  const mounted = useMounted();
  const { t } = useT();
  const L = useLearning();
  const [session, setSession] = useState<LearnRow[] | null>(null);
  const today = dayKey(new Date());
  const dueCards = useMemo(() => L.due.filter(isCard), [L.due]);
  const dueOther = useMemo(() => L.due.filter((r) => !isCard(r)), [L.due]);
  if (!mounted) return <Skeleton className="h-96" />;

  const boxes = Array.from({ length: BOX_MAX + 1 }, (_, b) => L.learned.filter((r) => r.box === b).length);
  return (
    <>
      <PageHeader title={t("memorize.title")} subtitle={t("memorize.subtitle")} action={<LangSwitch />} />
      {session ? <Session items={session} onExit={() => setSession(null)} /> : L.learned.length === 0 ? (
        <Empty title={t("common.emptyTitle")} body={t("memorize.empty")} action={<div className="flex flex-wrap justify-center gap-2"><Link href="/asma-ul-husna" className="rounded-xl bg-primary px-4 py-2.5 text-sm text-primary-ink">{t("memorize.names")}</Link><Link href="/stories/learn" className="rounded-xl border border-line px-4 py-2.5 text-sm">{t("memorize.prophets")}</Link><Link href="/tafseer" className="rounded-xl border border-line px-4 py-2.5 text-sm">{t("memorize.tafseer")}</Link></div>} />
      ) : (
        <div className="space-y-6">
          <Card className="flex flex-wrap items-center justify-between gap-4 bg-primary-soft">
            <div><h2 className="font-display text-lg font-semibold">{t("memorize.due")}</h2><p className="text-sm text-muted">{L.due.length ? t("memorize.dueCount", { n: L.due.length }) : t("memorize.nothingDue")}</p></div>
            <Button disabled={!dueCards.length} onClick={() => setSession(dueCards)}>{t("memorize.startSession")}</Button>
          </Card>
          {dueOther.length > 0 && (
            <Card className="space-y-2"><h2 className="font-medium">{t("memorize.reviewByOpening")}</h2>
              <ul className="divide-y divide-line text-sm">{dueOther.map((r) => <li key={r.id} className="flex items-center justify-between py-2"><span>{t(KIND_KEY[r.kind])} · {r.itemKey}</span><Link href={hrefFor(r)} className="min-h-10 py-2 text-primary">{t("memorize.openItem")} →</Link></li>)}</ul></Card>)}
          <Card className="space-y-3">
            <h2 className="font-display text-lg font-semibold">{t("memorize.boxes")} · {t("memorize.total")}: {L.learned.length}</h2>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">{boxes.map((n, b) => <div key={b} className="rounded-xl bg-surface-2 p-3 text-center"><p className="text-xs text-muted">{t("memorize.box", { n: b })}</p><p className="font-display text-2xl font-semibold text-primary">{n}</p></div>)}</div>
            <p className="text-xs text-muted">{t("memorize.how")}: {t("memorize.howText")}</p>
          </Card>
          <p className="sr-only">{today}</p>
        </div>
      )}
    </>
  );
}
