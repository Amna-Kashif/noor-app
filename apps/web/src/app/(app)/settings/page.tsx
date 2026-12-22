"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { authClient } from "@/auth-client";
import { useMounted } from "@/client/hooks";
import { clearLocal } from "@/client/store";
import { clearSettings, updateSettings, useSettings, type Settings } from "@/client/settings";
import { permission, requestPermission, testNotification, type Perm } from "@/client/notify";
import { resetPopupState } from "@/client/occasions";
import { Button, Card, PageHeader, Skeleton, cx, inputCls } from "@/components/ui";
import { LocationPicker } from "@/components/LocationPicker";
import { DraftNote, LangSwitch } from "@/components/LangSwitch";
import { useT } from "@/i18n";
import { INTERESTS } from "@/content/habit-presets";
import type { TKey } from "@/i18n/types";

function Toggle({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center justify-between gap-4 py-1.5">
      <span><span className="text-sm font-medium">{label}</span>{hint && <span className="block text-xs text-muted">{hint}</span>}</span>
      <span className="relative inline-flex h-7 w-12 shrink-0">
        <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
        <span className="absolute inset-0 rounded-full bg-line transition peer-checked:bg-primary peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-gold" />
        <span className="absolute left-1 top-1 h-5 w-5 rounded-full bg-white shadow transition peer-checked:translate-x-5" />
      </span>
    </label>
  );
}

export default function SettingsPage() {
  const mounted = useMounted();
  const router = useRouter();
  const s = useSettings();
  const { t } = useT();
  const { data: session } = authClient.useSession();
  const [perm, setPerm] = useState<Perm>("default");
  const [confirmText, setConfirmText] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState<string | null>(null);
  useEffect(() => setPerm(permission()), []);

  if (!mounted) return <Skeleton className="h-96" />;
  const n = s.notify;
  const setN = (p: Partial<Settings["notify"]>) => updateSettings({ notify: { ...n, ...p } });

  async function enable() {
    const p = await requestPermission(); setPerm(p);
    if (p === "granted") void testNotification();
  }
  async function exportData() {
    const r = await fetch("/api/account");
    if (!r.ok) return setMsg(t("settings.exportFailed"));
    const blob = await r.blob(); const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "noor-export.json"; a.click(); URL.revokeObjectURL(a.href);
    setMsg(t("settings.exportDone"));
  }
  async function deleteAccount() {
    setBusy(true);
    const r = await fetch("/api/account", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ confirm: "DELETE" }) });
    setBusy(false);
    if (!r.ok) return setMsg(t("settings.deleteFailed"));
    clearLocal(); clearSettings(); router.replace("/dashboard"); router.refresh();
  }

  return (
    <>
      <PageHeader title={t("settings.title")} subtitle={t("settings.subtitle")} />
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="space-y-4">
          <h2 className="font-display text-lg font-semibold">{t("settings.profile")}</h2>
          <label className="block text-sm"><span className="mb-1 block font-medium">{t("settings.displayName")}</span>
            <input className={inputCls} value={name ?? (s.displayName || session?.user.name || "")} maxLength={80} onChange={(e) => setName(e.target.value)} onBlur={() => { if (name !== null) updateSettings({ displayName: name.trim() }); }} /></label>
          {session ? <p className="text-sm text-muted">{t("settings.signedInAs", { email: session.user.email })}</p>
            : <p className="text-sm text-muted">Guest mode: your data is saved on this device only. <a className="font-medium text-primary" href="/sign-in">Sign in</a> to back it up.</p>}
        </Card>

        <Card className="space-y-4">
          <h2 className="font-display text-lg font-semibold">{t("settings.appearance")}</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm"><span className="mb-1 block font-medium">{t("settings.theme")}</span>
              <select className={inputCls} value={s.theme} onChange={(e) => updateSettings({ theme: e.target.value as Settings["theme"] })}><option value="system">{t("settings.themeSystem")}</option><option value="light">{t("settings.themeLight")}</option><option value="dark">{t("settings.themeDark")}</option></select></label>
            <div className="text-sm"><span className="mb-1 block font-medium">{t("settings.language")}</span><LangSwitch /></div>
          </div>
          <label className="block text-sm"><span className="mb-1 block font-medium">{t("settings.textSize", { n: Math.round(s.fontScale * 100) })}</span>
            <input type="range" min={0.85} max={1.5} step={0.05} value={s.fontScale} onChange={(e) => updateSettings({ fontScale: Number(e.target.value) })} className="w-full accent-[var(--primary)]" /></label>
          <Toggle label={t("settings.reduceMotion")} hint={t("settings.reduceMotionHint")} checked={s.reduceMotion} onChange={(v) => updateSettings({ reduceMotion: v })} />
          <p className="rounded-xl bg-surface-2 p-3 text-xs text-muted">{t("settings.languageHint")}</p>
          <DraftNote />
        </Card>

        <Card className="space-y-3">
          <h2 className="font-display text-lg font-semibold">{t("settings.learning")}</h2>
          <fieldset><legend className="mb-1 text-sm font-medium">{t("settings.interests")}</legend>
            <p className="mb-2 text-xs text-muted">{t("settings.interestsHint")}</p>
            <div className="flex flex-wrap gap-2">
              {INTERESTS.map((i) => { const on = s.interests.includes(i); const key = ("onboarding.interest" + i[0].toUpperCase() + i.slice(1)) as TKey;
                return <button key={i} type="button" aria-pressed={on} onClick={() => updateSettings({ interests: on ? s.interests.filter((x) => x !== i) : [...s.interests, i] })}
                  className={cx("min-h-10 rounded-full border px-3.5 text-sm", on ? "border-primary bg-primary text-primary-ink" : "border-line text-muted hover:bg-surface-2")}>{on ? "✓ " : ""}{t(key)}</button>; })}
            </div>
          </fieldset>
          <Button variant="ghost" onClick={() => updateSettings({ onboarded: false })}>{t("settings.redoSetup")}</Button>
        </Card>

        <Card className="space-y-3">
          <h2 className="font-display text-lg font-semibold">{t("settings.location")}</h2>
          <LocationPicker />
          <label className="block text-sm"><span className="mb-1 block font-medium">{t("settings.moon")}</span>
            <select className={inputCls} value={s.hijriAdjustment} onChange={(e) => updateSettings({ hijriAdjustment: Number(e.target.value) })}>
              {[-2, -1, 0, 1, 2].map((d) => <option key={d} value={d}>{d === 0 ? t("settings.moonNone") : `${d > 0 ? "+" : ""}${t(Math.abs(d) > 1 ? "settings.moonDays" : "settings.moonDay", { n: d })}`}</option>)}</select>
            <span className="mt-1 block text-xs text-muted">{t("settings.moonHint")}</span></label>
        </Card>

        <Card className="space-y-3" id="occasions">
          <h2 className="font-display text-lg font-semibold">{t("occasions.settingsTitle")}</h2>
          <label className="block text-sm"><span className="mb-1 block font-medium">{t("occasions.settingsConvention")}</span>
            <select className={inputCls} value={s.calendarConvention} onChange={(e) => updateSettings({ calendarConvention: e.target.value as Settings["calendarConvention"] })}>
              <option value="umalqura">{t("occasions.conv_umalqura")}</option><option value="civil">{t("occasions.conv_civil")}</option></select>
            <span className="mt-1 block text-xs text-muted">{t("occasions.settingsConventionHelp")}</span></label>
          <p className="text-xs text-muted">{t("occasions.settingsOffsetHelp")} {t("occasions.settingsPakistan")} {t("occasions.sunsetNote")}</p>
          <label className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" className="h-5 w-5 accent-[var(--primary)]" checked={s.occasionPopups} onChange={(e) => updateSettings({ occasionPopups: e.target.checked })} />{t("occasions.settingsPopups")}</label>
          <label className="block text-sm"><span className="mb-1 block font-medium">{t("occasions.settingsLead")}</span>
            <select className={inputCls} value={s.occasionLeadDays} onChange={(e) => updateSettings({ occasionLeadDays: Number(e.target.value) })}>
              {[0, 1, 3, 7].map((d) => <option key={d} value={d}>{d}</option>)}</select></label>
          <Button variant="ghost" onClick={() => { resetPopupState(); setMsg(t("occasions.settingsResetDone")); }}>{t("occasions.settingsReset")}</Button>
        </Card>

        <Card className="space-y-1">
          <h2 className="font-display text-lg font-semibold">{t("settings.notifications")}</h2>
          {perm === "unsupported" && <p className="rounded-xl bg-surface-2 p-3 text-sm text-muted">{t("settings.notifUnsupported")}</p>}
          {perm === "denied" && <p className="rounded-xl bg-danger/10 p-3 text-sm text-danger">{t("settings.notifDenied")}</p>}
          {perm === "default" && <div className="rounded-xl bg-surface-2 p-3 text-sm"><p className="mb-2">{t("settings.notifAsk")}</p><Button onClick={enable}>{t("settings.notifEnable")}</Button></div>}
          {perm === "granted" && <div className="flex items-center justify-between rounded-xl bg-primary-soft p-3 text-sm text-primary"><span>{t("settings.notifOn")}</span><Button variant="ghost" onClick={() => void testNotification()}>{t("settings.notifTest")}</Button></div>}
          <Toggle label={t("settings.nPrayer")} checked={n.prayer} onChange={(v) => setN({ prayer: v })} />
          <Toggle label={t("settings.nSuhoor")} hint={t("settings.nSuhoorHint", { n: n.suhoorLead })} checked={n.suhoor} onChange={(v) => setN({ suhoor: v })} />
          <Toggle label={t("settings.nIftar")} hint={t("settings.nIftarHint", { n: n.iftarLead })} checked={n.iftar} onChange={(v) => setN({ iftar: v })} />
          <Toggle label={t("settings.nQuran")} checked={n.quran} onChange={(v) => setN({ quran: v })} />
          <Toggle label={t("settings.nWorship")} checked={n.worship} onChange={(v) => setN({ worship: v })} />
          <Toggle label={t("settings.nLastTen")} checked={n.lastTenNights} onChange={(v) => setN({ lastTenNights: v })} />
          <div className="grid grid-cols-3 gap-2 pt-2">
            {([["prayerLead", t("settings.prayerLead")], ["suhoorLead", t("settings.suhoorLead")], ["iftarLead", t("settings.iftarLead")]] as const).map(([k, l]) => (
              <label key={k} className="text-xs text-muted">{l}<input type="number" min={0} max={120} value={n[k]} className={cx(inputCls, "!min-h-9 mt-0.5")} onChange={(e) => setN({ [k]: Math.max(0, Math.min(120, Math.trunc(Number(e.target.value) || 0))) })} /></label>))}
          </div>
          <p className="pt-2 text-xs text-muted">{t("settings.notifNote")}</p>
        </Card>

        <Card className="space-y-3 lg:col-span-2">
          <h2 className="font-display text-lg font-semibold">{t("settings.privacy")}</h2>
          <p className="text-sm text-muted">{t("settings.privacyText")}</p>
          <div className="flex flex-wrap gap-2">{session && <Button variant="ghost" onClick={exportData}>{t("settings.exportData")}</Button>}
            <Button variant="ghost" onClick={() => { clearLocal(); location.reload(); }}>{t("settings.clearCache")}</Button></div>
          {session && <details className="rounded-xl border border-danger/30 p-3"><summary className="cursor-pointer text-sm font-medium text-danger">{t("settings.deleteAccount")}</summary>
            <p className="my-2 text-sm text-muted">{t("settings.deleteText")}</p>
            <div className="flex gap-2"><input value={confirmText} onChange={(e) => setConfirmText(e.target.value)} aria-label={t("settings.deleteLabel")} className={inputCls} />
              <Button variant="danger" disabled={confirmText !== "DELETE" || busy} onClick={deleteAccount}>{t("settings.deleteForever")}</Button></div></details>}
          {msg && <p role="status" className="text-sm text-muted">{msg}</p>}
        </Card>
      </div>
    </>
  );
}
