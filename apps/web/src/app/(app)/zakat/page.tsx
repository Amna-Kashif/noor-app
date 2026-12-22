"use client";
import { useMemo, useState } from "react";
import { useMounted } from "@/client/hooks";
import { remove, upsert, useRows } from "@/client/store";
import { Button, Card, Empty, PageHeader, Skeleton, inputCls } from "@/components/ui";
import { GOLD_NISAB_GRAMS, SILVER_NISAB_GRAMS, calculateZakat, type ZakatAssumptions, type ZakatInputs } from "@/lib/zakat";

const CURRENCIES = ["PKR", "USD", "GBP", "EUR", "SAR", "AED", "INR", "BDT", "CAD", "AUD", "MYR", "TRY", "EGP"];
const FIELDS: [keyof ZakatInputs, string, string][] = [
  ["cash", "Cash in hand", ""], ["bank", "Bank balances", "Savings and current accounts"],
  ["goldGrams", "Gold — investment / bullion (grams)", ""], ["jewelleryGoldGrams", "Gold jewellery for personal use (grams)", "Counted only if enabled below"],
  ["silverGrams", "Silver (grams)", ""], ["investments", "Investments (market value)", "Shares and funds held for profit"],
  ["business", "Business assets", "Trade goods and business cash at market value"], ["receivables", "Money owed to you", "Debts you expect to be repaid"],
  ["liabilities", "Debts you owe (due within the year)", "Deducted from your total"],
];
const money = (n: number, c: string) => new Intl.NumberFormat(undefined, { style: "currency", currency: c, maximumFractionDigits: 2 }).format(n);

export default function ZakatPage() {
  const mounted = useMounted();
  const saved = useRows<{ id: string; label: string; currency: string; result: { zakatDue: number; aboveNisab: boolean }; updatedAt?: string; inputs: ZakatInputs; assumptions: ZakatAssumptions }>("zakatCalculations");
  const [currency, setCurrency] = useState("USD");
  const [v, setV] = useState<Record<string, string>>({ goldPricePerGram: "", silverPricePerGram: "" });
  const [a, setA] = useState<ZakatAssumptions>({ nisabBasis: "silver", jewelleryZakatable: false, rate: 0.025 });
  const [label, setLabel] = useState(""); const [msg, setMsg] = useState("");

  const num = (k: string) => { const n = parseFloat(v[k] ?? ""); return Number.isFinite(n) && n > 0 ? n : 0; };
  const inputs: ZakatInputs = useMemo(() => ({
    currency, goldPricePerGram: num("goldPricePerGram"), silverPricePerGram: num("silverPricePerGram"),
    cash: num("cash"), bank: num("bank"), goldGrams: num("goldGrams"), jewelleryGoldGrams: num("jewelleryGoldGrams"), silverGrams: num("silverGrams"),
    investments: num("investments"), business: num("business"), receivables: num("receivables"), liabilities: num("liabilities"),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [v, currency]);
  const r = useMemo(() => calculateZakat(inputs, a), [inputs, a]);
  const pricesMissing = !inputs.goldPricePerGram && !inputs.silverPricePerGram;

  if (!mounted) return <Skeleton className="h-96" />;
  function save() {
    if (pricesMissing) return setMsg("Enter today's gold and/or silver price so the nisab can be calculated.");
    const l = label.trim() || `Zakat ${new Date().toLocaleDateString()}`;
    upsert("zakatCalculations", { label: l, currency, inputs, assumptions: a, result: r });
    setMsg("Saved to your account."); setLabel("");
  }
  function load(s: (typeof saved)[number]) {
    setCurrency(s.currency); setA(s.assumptions);
    setV(Object.fromEntries(Object.entries(s.inputs).filter(([k]) => k !== "currency").map(([k, x]) => [k, x ? String(x) : ""])));
    setMsg(`Loaded “${s.label}”.`);
  }

  return (
    <>
      <PageHeader title="Zakat calculator" arabicTitle="الزكاة" subtitle="Zakat is 2.5% of eligible wealth held for a full lunar year, once it reaches the nisab." />
      <div className="grid gap-5 lg:grid-cols-5">
        <div className="space-y-5 lg:col-span-3">
          <Card>
            <h2 className="font-display mb-3 text-lg font-semibold">Prices & currency</h2>
            <div className="grid gap-3 sm:grid-cols-3">
              <label className="text-sm"><span className="mb-1 block font-medium">Currency</span><select className={inputCls} value={currency} onChange={(e) => setCurrency(e.target.value)}>{CURRENCIES.map((c) => <option key={c}>{c}</option>)}</select></label>
              <label className="text-sm"><span className="mb-1 block font-medium">Gold / gram</span><input inputMode="decimal" className={inputCls} value={v.goldPricePerGram} onChange={(e) => setV({ ...v, goldPricePerGram: e.target.value })} placeholder="e.g. 75" /></label>
              <label className="text-sm"><span className="mb-1 block font-medium">Silver / gram</span><input inputMode="decimal" className={inputCls} value={v.silverPricePerGram} onChange={(e) => setV({ ...v, silverPricePerGram: e.target.value })} placeholder="e.g. 0.9" /></label>
            </div>
            <p className="mt-2 text-xs text-muted">Prices are entered by you — look up today's rate in your currency from a trusted local source. Nothing is fetched automatically.</p>
          </Card>
          <Card>
            <h2 className="font-display mb-3 text-lg font-semibold">Your wealth ({currency})</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {FIELDS.map(([k, l, h]) => (
                <label key={k} className="text-sm"><span className="mb-1 block font-medium">{l}</span>
                  <input inputMode="decimal" className={inputCls} value={v[k] ?? ""} onChange={(e) => setV({ ...v, [k]: e.target.value })} aria-describedby={h ? `${k}-h` : undefined} />
                  {h && <span id={`${k}-h`} className="mt-1 block text-xs text-muted">{h}</span>}</label>))}
            </div>
          </Card>
          <Card>
            <h2 className="font-display mb-3 text-lg font-semibold">Scholarly assumptions</h2>
            <div className="space-y-3 text-sm">
              <label className="block"><span className="mb-1 block font-medium">Nisab based on</span>
                <select className={inputCls} value={a.nisabBasis} onChange={(e) => setA({ ...a, nisabBasis: e.target.value as ZakatAssumptions["nisabBasis"] })}>
                  <option value="silver">Silver — {SILVER_NISAB_GRAMS} g (lower threshold; favours the poor)</option>
                  <option value="gold">Gold — {GOLD_NISAB_GRAMS} g</option><option value="lower_of_both">Whichever is lower</option></select></label>
              <label className="flex items-start gap-3"><input type="checkbox" className="mt-1 h-5 w-5 accent-[var(--primary)]" checked={a.jewelleryZakatable} onChange={(e) => setA({ ...a, jewelleryZakatable: e.target.checked })} />
                <span>Count gold jewellery worn personally <span className="block text-xs text-muted">Hanafi scholars say yes; most others say no. Follow your school or ask a scholar.</span></span></label>
              <label className="block"><span className="mb-1 block font-medium">Rate (%)</span><input className={inputCls} inputMode="decimal" value={(a.rate * 100).toString()} onChange={(e) => { const n = parseFloat(e.target.value); setA({ ...a, rate: Number.isFinite(n) ? Math.min(100, Math.max(0, n)) / 100 : 0.025 }); }} /></label>
            </div>
          </Card>
        </div>

        <div className="space-y-5 lg:col-span-2">
          <Card className="lg:sticky lg:top-20">
            <h2 className="font-display text-lg font-semibold">Result</h2>
            {pricesMissing ? <p className="mt-2 text-sm text-muted">Enter a gold or silver price to see whether you reach the nisab.</p> : (<>
              <p className="mt-2 text-sm text-muted">Nisab ({r.nisabBasisUsed}): <span className="font-semibold text-ink">{money(r.nisab, currency)}</span></p>
              <dl className="mt-3 space-y-1 text-sm">
                {r.lines.filter((l) => l.amount > 0).map((l) => (<div key={l.label} className="flex justify-between"><dt className="text-muted">{l.label}</dt><dd className="tabular-nums">{money(l.amount, currency)}</dd></div>))}
                <div className="flex justify-between border-t border-line pt-1"><dt>Total assets</dt><dd className="tabular-nums">{money(r.totalAssets, currency)}</dd></div>
                <div className="flex justify-between"><dt className="text-muted">Less debts</dt><dd className="tabular-nums">− {money(r.liabilities, currency)}</dd></div>
                <div className="flex justify-between font-medium"><dt>Net zakatable wealth</dt><dd className="tabular-nums">{money(r.netWealth, currency)}</dd></div>
              </dl>
              <div className="mt-4 rounded-2xl bg-primary p-4 text-primary-ink">
                <p className="text-xs uppercase tracking-wide opacity-80">{r.aboveNisab ? "Zakat due" : "Below the nisab"}</p>
                <p className="font-display text-3xl font-semibold tabular-nums">{money(r.zakatDue, currency)}</p>
                {!r.aboveNisab && <p className="mt-1 text-sm opacity-90">Zakat is not obligatory on this amount under the chosen assumptions. Voluntary charity is always welcome.</p>}
              </div></>)}
            <div className="mt-4 flex gap-2"><input value={label} onChange={(e) => setLabel(e.target.value)} aria-label="Name this calculation" placeholder="Name (optional)" className={inputCls} /><Button onClick={save}>Save</Button></div>
            {msg && <p role="status" className="mt-2 text-sm text-muted">{msg}</p>}
            <p className="mt-3 text-xs text-muted">This calculator is an aid, not a fatwa. Zakat is due on wealth held for one full lunar year above the nisab; rulings differ — consult a qualified scholar for your situation.</p>
          </Card>
          <Card><h2 className="font-display mb-2 text-lg font-semibold">Saved calculations</h2>
            {saved.length === 0 ? <Empty title="Nothing saved" body="Save a calculation to compare year to year." /> : (
              <ul className="divide-y divide-line text-sm">{[...saved].sort((x, y) => (y.updatedAt ?? "").localeCompare(x.updatedAt ?? "")).map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-2 py-2"><span><span className="font-medium">{s.label}</span><span className="block text-xs text-muted">{money(s.result.zakatDue, s.currency)}</span></span>
                  <span className="flex gap-3"><button className="text-primary" onClick={() => load(s)}>Open</button><button className="text-danger" onClick={() => remove("zakatCalculations", s.id)} aria-label={`Delete ${s.label}`}>Delete</button></span></li>))}</ul>)}</Card>
        </div>
      </div>
    </>
  );
}
