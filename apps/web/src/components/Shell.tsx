"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { authClient } from "@/auth-client";
import { clearLocal, syncNow, useStore } from "@/client/store";
import { clearSettings, updateSettings, useSettings } from "@/client/settings";
import { useMounted } from "@/client/hooks";
import { LANGUAGES, useT } from "@/i18n";
import type { TKey } from "@/i18n/types";
import { Onboarding } from "./Onboarding";
import { LocationPrompt, openLocationPicker } from "./LocationPrompt";
import { OccasionPopup } from "./occasions/OccasionPopup";
import { Crescent, cx } from "./ui";

const I = {
  chat: "M4 5h16v11H9l-5 4z",
  home: "M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  prayer: "M12 3v3m0 12v3M3 12h3m12 0h3M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",
  star: "M12 3l2.5 5 5.5.8-4 3.9.9 5.5L12 15.5 7.1 18.2 8 12.7 4 8.8 9.5 8z",
  heart: "M12 21s-7-4.6-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.4-7 10-7 10z",
  book: "M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5m5-2v10l2.5-1.5L14 13V3",
  doc: "M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7",
  story: "M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2zM8 7h6M8 11h6",
  khatam: "M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM9 8h6M9 12h4",
  plus: "M12 8v8M8 12h8M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0z",
  moon: "M20 14a8 8 0 1 1-10-10 6.5 6.5 0 0 0 10 10z",
  list: "M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 5v4l3 2",
  cal: "M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM4 10h16M8 3v4m8-4v4",
  coin: "M12 2v20M17 6.5C16 5 14.2 4 12 4c-2.8 0-5 1.3-5 3.5S9 11 12 12s5 2 5 4.5S14.8 20 12 20c-2.4 0-4.3-1-5.3-2.6",
  compass: "M12 2l3 9-3 2-3-2zM12 13l3 9-3-2-3 2z",
  gear: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12l2-1-2-4-2 .5a7 7 0 0 0-1.5-1L15 4H9l-.5 2.5a7 7 0 0 0-1.5 1L5 7l-2 4 2 1a7 7 0 0 0 0 2l-2 1 2 4 2-.5a7 7 0 0 0 1.5 1L9 22h6l.5-2.5a7 7 0 0 0 1.5-1l2 .5 2-4-2-1a7 7 0 0 0 0-2z",
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-5-5",
  check: "M5 12l4 4 10-10M3 4h18v16H3z",
  spark: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 17l.8 2.2L22 20l-2.2.8L19 23l-.8-2.2L16 20l2.2-.8z",
  brain: "M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 6 1V4a3 3 0 0 0-3 0zM15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-3 1",
};
type NavItem = { href: string; key: TKey; icon: string };
/** Grouped navigation: Home, Worship, Quran & Learning, Personal Growth, Islamic Calendar. Labels come from the nav namespace. */
const GROUPS: { key: TKey | null; items: NavItem[] }[] = [
  { key: null, items: [{ href: "/dashboard", key: "nav.home", icon: I.home }, { href: "/ask", key: "nav.ask", icon: I.chat }, { href: "/search", key: "nav.search", icon: I.search }] },
  { key: "nav.groupWorship", items: [
    { href: "/prayer", key: "nav.prayer", icon: I.prayer }, { href: "/namaz", key: "nav.namaz", icon: I.star }, { href: "/adhkar", key: "nav.adhkar", icon: I.heart },
    { href: "/tasbeeh", key: "nav.tasbeeh", icon: I.clock }, { href: "/fasting", key: "nav.fasting", icon: I.moon }, { href: "/zakat", key: "nav.zakat", icon: I.coin }, { href: "/charity", key: "nav.charity", icon: I.plus }, { href: "/qibla", key: "nav.qibla", icon: I.compass } ] },
  { key: "nav.groupLearn", items: [
    { href: "/quran", key: "nav.quran", icon: I.book }, { href: "/tafseer", key: "nav.tafseer", icon: I.spark }, { href: "/khatam", key: "nav.khatam", icon: I.khatam }, { href: "/ahadees", key: "nav.ahadees", icon: I.doc },
    { href: "/duas", key: "nav.duas", icon: I.heart }, { href: "/stories", key: "nav.stories", icon: I.story }, { href: "/asma-ul-husna", key: "nav.asma", icon: I.star }, { href: "/memorize", key: "nav.memorize", icon: I.brain }, { href: "/quiz", key: "nav.quiz", icon: I.check } ] },
  { key: "nav.groupGrowth", items: [
    { href: "/my-journey", key: "nav.journey", icon: I.spark }, { href: "/daily-goals", key: "nav.goals", icon: I.check }, { href: "/planner", key: "nav.planner", icon: I.list }, { href: "/spiritual-timeline", key: "nav.timeline", icon: I.clock } ] },
  { key: "nav.groupCalendar", items: [
    { href: "/islamic-occasions", key: "nav.occasions", icon: I.spark }, { href: "/islamic-calendar", key: "nav.islamicCalendar", icon: I.cal }, { href: "/monthly-guidance", key: "nav.monthly", icon: I.moon }, { href: "/calendar", key: "nav.prayerCalendar", icon: I.cal } ] },
  { key: null, items: [{ href: "/settings", key: "nav.settings", icon: I.gear }] },
];
const ALL = GROUPS.flatMap((g) => g.items);
const MOBILE_PRIMARY = ["/dashboard", "/prayer", "/quran", "/my-journey"];

function Icon({ d }: { d: string }) {
  return <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>;
}

function ThemeToggle() {
  const s = useSettings();
  const { t } = useT();
  const mounted = useMounted();
  const dark = mounted && (s.theme === "dark" || (s.theme === "system" && matchMedia("(prefers-color-scheme: dark)").matches));
  return (
    <button onClick={() => updateSettings({ theme: dark ? "light" : "dark" })} aria-label={dark ? t("nav.toLight") : t("nav.toDark")} aria-pressed={dark} title={dark ? t("nav.toLight") : t("nav.toDark")}
      className="grid h-9 w-9 place-items-center rounded-full border border-line text-muted hover:bg-surface-2 hover:text-ink">
      <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {dark ? <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></> : <path d="M20 14a8 8 0 1 1-10-10 6.5 6.5 0 0 0 10 10z" />}
      </svg>
    </button>
  );
}

function LangToggle({ wide = false }: { wide?: boolean }) {
  const s = useSettings();
  const { t } = useT();
  const next = LANGUAGES.find((l) => l.code !== s.language) ?? LANGUAGES[0];
  return (
    <button type="button" onClick={() => updateSettings({ language: next.code })} aria-label={t("nav.language") + ": " + next.native} title={t("nav.language") + ": " + next.native}
      className={cx("flex shrink-0 items-center justify-center border border-line text-sm font-medium hover:bg-surface-2", wide ? "min-h-11 rounded-xl" : "h-9 rounded-full px-3 text-xs font-semibold text-muted hover:text-ink")}>{wide ? "🌐 " : ""}{next.native}</button>
  );
}

function SyncBadge({ guest }: { guest: boolean }) {
  const { status, pending, state } = useStore();
  if (guest) return <Link href="/sign-in" className="flex min-h-9 items-center gap-2 rounded-full border border-line px-3 py-1.5 text-xs text-muted hover:bg-surface-2" title="Saved on this device. Sign in to back up and sync across devices."><span className="h-2 w-2 rounded-full bg-gold" />Guest<span className="hidden sm:inline"> · Sign in to back up</span></Link>;
  const label = status === "offline" ? "Offline — changes saved on this device" : status === "syncing" ? "Syncing…" : status === "error" ? "Sync problem — will retry" : pending ? `${pending} change${pending > 1 ? "s" : ""} waiting` : "Synced";
  const color = status === "offline" ? "bg-gold" : status === "error" ? "bg-danger" : status === "syncing" ? "bg-gold animate-pulse" : "bg-ok";
  return (
    <button onClick={() => void syncNow()} className="flex min-h-9 items-center gap-2 rounded-full border border-line px-3 py-1.5 text-xs text-muted hover:bg-surface-2" title={state.lastSyncedAt ? `Last synced ${new Date(state.lastSyncedAt).toLocaleTimeString()}` : "Not synced yet"} aria-live="polite">
      <span className={cx("h-2 w-2 rounded-full", color)} />{label}
    </button>
  );
}

export function Shell({ user, children }: { user: { name: string; email: string } | null; children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const { t } = useT();
  const [more, setMore] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const { state } = useStore();

  async function signOut() {
    if (state.outbox.length && !confirm(`${state.outbox.length} change(s) haven't synced yet. Signing out removes this device's copy. Sign out anyway?`)) return;
    await authClient.signOut();
    clearLocal(); clearSettings();
    router.replace("/dashboard"); router.refresh();
  }

  // the most specific nav entry wins, so /stories/learn highlights Prophets and /calendar never matches /islamic-calendar
  const activeHref = ALL.filter((n) => path === n.href || path.startsWith(n.href + "/")).sort((a, b) => b.href.length - a.href.length)[0]?.href;
  const link = (n: NavItem, extra = "") => (
    <Link key={n.href} href={n.href} onClick={() => setMore(false)} aria-current={activeHref === n.href ? "page" : undefined}
      className={cx("relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium", activeHref === n.href ? "text-primary" : "text-muted hover:bg-surface-2 hover:text-ink", extra)}>
      {activeHref === n.href && <motion.span layoutId="nav-pill" className="absolute inset-0 -z-0 rounded-xl bg-primary-soft" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
      <span className="relative z-10"><Icon d={n.icon} /></span>
      {!collapsed && <span className="relative z-10">{t(n.key)}</span>}
    </Link>
  );

  return (
    <div className="min-h-screen lg:flex">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-3 focus:py-2">Skip to content</a>
      <aside className={cx("no-print sticky top-0 hidden h-screen shrink-0 flex-col border-r border-line bg-surface/70 p-3 backdrop-blur lg:flex", collapsed ? "w-[72px]" : "w-60")}>
        <div className="mb-4 flex items-center gap-2 px-2 pt-2">
          <Link href="/dashboard" aria-label={t("nav.goHome")} className="flex items-center gap-2 rounded-xl hover:opacity-85">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary text-[#f0cf7a]"><Crescent className="h-5 w-5" /></span>
            {!collapsed && <span className="font-display text-lg font-semibold">Noor</span>}
          </Link>
          <button onClick={() => setCollapsed((c) => !c)} aria-label={collapsed ? t("nav.expand") : t("nav.collapse")} className="ml-auto grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-surface-2">
            <svg viewBox="0 0 24 24" className={cx("h-4 w-4 transition-transform", collapsed && "rotate-180")} fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 6l-6 6 6 6" /></svg>
          </button>
        </div>
        <nav aria-label={t("nav.main")} className="flex flex-1 flex-col gap-1 overflow-y-auto">
          {GROUPS.map((g, i) => (
            <div key={i} className={cx("flex flex-col gap-1", g.key && "mt-2")}>
              {g.key && (collapsed ? <hr className="mx-2 border-line" /> : <p className="px-3 pb-0.5 pt-1 text-[11px] font-semibold uppercase tracking-wider text-muted">{t(g.key)}</p>)}
              {g.items.map((n) => link(n))}
            </div>
          ))}
        </nav>
        <div className="mt-2 border-t border-line pt-3">
          {!collapsed && <div className="mb-2 grid grid-cols-2 gap-2"><button onClick={openLocationPicker} className="min-h-10 rounded-xl border border-line text-xs font-medium hover:bg-surface-2">📍 Location</button><LangToggle wide /></div>}
          {user && !collapsed && <p className="truncate px-2 text-sm font-medium">{user.name}</p>}
          {user && !collapsed && <p className="truncate px-2 text-xs text-muted">{user.email}</p>}
          {user
            ? <button onClick={signOut} className="mt-2 w-full rounded-xl px-3 py-2 text-left text-sm text-muted hover:bg-surface-2">{collapsed ? "↩" : t("nav.signOut")}</button>
            : <Link href="/sign-in" className="mt-2 block w-full rounded-xl px-3 py-2 text-left text-sm text-primary hover:bg-surface-2">{collapsed ? "↪" : "Sign in to back up"}</Link>}
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <div className="no-print sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-line bg-bg/80 px-[var(--spacing-gutter)] py-2.5 backdrop-blur">
          <Link href="/dashboard" aria-label={t("nav.goHome")} className="flex min-h-11 items-center gap-2 font-display font-semibold hover:opacity-85 lg:hidden"><Crescent className="h-5 w-5 text-gold" />Noor</Link>
          <span className="hidden lg:block" />
          <div className="flex items-center gap-2"><Link href="/search" aria-label={t("nav.search")} className="grid h-9 w-9 place-items-center rounded-full border border-line text-muted hover:bg-surface-2 hover:text-ink"><Icon d={I.search} /></Link><ThemeToggle />{user && <SyncBadge guest={false} />}</div>
        </div>
        <Onboarding />
        <OccasionPopup />
        <LocationPrompt />
        <main id="main" className="mx-auto w-full max-w-6xl px-[var(--spacing-gutter)] pb-28 pt-6 lg:pb-12">{children}</main>
      </div>

      <nav aria-label={t("nav.primary")} className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/90 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
        <ul className="mx-auto grid max-w-lg grid-cols-5">
          {ALL.filter((n) => MOBILE_PRIMARY.includes(n.href)).map((n) => (
            <li key={n.href}><Link href={n.href} aria-current={activeHref === n.href ? "page" : undefined} className={cx("flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-medium", activeHref === n.href ? "text-primary" : "text-muted")}><Icon d={n.icon} />{t(n.key)}</Link></li>
          ))}
          <li><button onClick={() => setMore(true)} className="flex min-h-14 w-full flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-muted"><Icon d="M5 12h.01M12 12h.01M19 12h.01" />{t("nav.more")}</button></li>
        </ul>
      </nav>

      <AnimatePresence>
        {more && (
          <motion.div className="fixed inset-0 z-50 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <button aria-label={t("nav.closeMenu")} className="absolute inset-0 bg-black/40" onClick={() => setMore(false)} />
            <motion.div role="dialog" aria-label={t("nav.more")} className="absolute inset-x-0 bottom-0 rounded-t-3xl border-t border-line bg-surface p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]"
              initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", stiffness: 380, damping: 38 }}
              drag="y" dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.5 }} onDragEnd={(_, i) => { if (i.offset.y > 80) setMore(false); }}>
              <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-line" />
              <div className="max-h-[65vh] overflow-y-auto">
                {GROUPS.map((g, i) => {
                  const items = g.items.filter((n) => !MOBILE_PRIMARY.includes(n.href));
                  if (!items.length) return null;
                  return (
                    <section key={i} className="mb-3">
                      {g.key && <h2 className="mb-1.5 px-1 text-[11px] font-semibold uppercase tracking-wider text-muted">{t(g.key)}</h2>}
                      <div className="grid grid-cols-3 gap-2">{items.map((n) => link(n, "flex-col justify-center gap-1 border border-line text-center !py-3 !text-xs"))}</div>
                    </section>
                  );
                })}
              </div>
              <div className="mt-1 grid grid-cols-2 gap-2"><button onClick={() => { setMore(false); openLocationPicker(); }} className="min-h-11 rounded-xl border border-line text-sm font-medium">📍 Set location</button><LangToggle wide /></div>
              {user
                ? <button onClick={signOut} className="mt-2 w-full rounded-xl border border-line py-3 text-sm text-muted">{t("nav.signOut")}</button>
                : <Link href="/sign-in" className="mt-1 block w-full rounded-xl border border-line py-3 text-center text-sm text-primary">Sign in to back up</Link>}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
