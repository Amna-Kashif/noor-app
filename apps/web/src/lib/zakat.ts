/**
 * Zakat al-Mal calculator.
 *
 * Scholarly assumptions are explicit and user-configurable because rulings
 * differ: nisab basis (gold 87.48 g vs silver 612.36 g — many contemporary
 * scholars favour silver as it benefits the poor more; others use gold), the
 * rate (2.5% lunar year), and whether jewellery for personal use is zakatable
 * (Hanafi: yes; majority others: no). This tool is an aid, not a fatwa.
 */
export const GOLD_NISAB_GRAMS = 87.48;   // 20 mithqal
export const SILVER_NISAB_GRAMS = 612.36; // 200 dirham
export const ZAKAT_RATE = 0.025;

export interface ZakatAssumptions {
  nisabBasis: "silver" | "gold" | "lower_of_both";
  jewelleryZakatable: boolean;  // personal-use jewellery
  rate: number;                 // default 0.025
}

export interface ZakatInputs {
  currency: string;
  goldPricePerGram: number;
  silverPricePerGram: number;
  cash: number;
  bank: number;
  goldGrams: number;      // investment gold / bullion (always counted)
  jewelleryGoldGrams: number; // personal jewellery (counted if assumption on)
  silverGrams: number;
  investments: number;    // market value of shares/funds held as investment
  business: number;       // trade goods + business cash at market value
  receivables: number;    // debts owed to you that you expect to be repaid
  liabilities: number;    // debts due now / within the year
}

export interface ZakatResult {
  nisab: number;
  nisabBasisUsed: "silver" | "gold";
  lines: { label: string; amount: number }[];
  totalAssets: number;
  liabilities: number;
  netWealth: number;
  aboveNisab: boolean;
  zakatDue: number;
}

const nonNeg = (n: number) => (Number.isFinite(n) && n > 0 ? n : 0);
const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export function calculateZakat(i: ZakatInputs, a: ZakatAssumptions): ZakatResult {
  const goldNisab = GOLD_NISAB_GRAMS * nonNeg(i.goldPricePerGram);
  const silverNisab = SILVER_NISAB_GRAMS * nonNeg(i.silverPricePerGram);
  let nisab: number;
  let basis: "silver" | "gold";
  if (a.nisabBasis === "gold") { nisab = goldNisab; basis = "gold"; }
  else if (a.nisabBasis === "silver") { nisab = silverNisab; basis = "silver"; }
  else if (silverNisab > 0 && (goldNisab === 0 || silverNisab <= goldNisab)) { nisab = silverNisab; basis = "silver"; }
  else { nisab = goldNisab; basis = "gold"; }

  const gp = nonNeg(i.goldPricePerGram);
  const sp = nonNeg(i.silverPricePerGram);
  const lines = [
    { label: "Cash in hand", amount: nonNeg(i.cash) },
    { label: "Bank balances", amount: nonNeg(i.bank) },
    { label: "Gold (investment)", amount: nonNeg(i.goldGrams) * gp },
    { label: "Gold jewellery (personal)", amount: a.jewelleryZakatable ? nonNeg(i.jewelleryGoldGrams) * gp : 0 },
    { label: "Silver", amount: nonNeg(i.silverGrams) * sp },
    { label: "Investments", amount: nonNeg(i.investments) },
    { label: "Business assets", amount: nonNeg(i.business) },
    { label: "Receivables (expected)", amount: nonNeg(i.receivables) },
  ].map((l) => ({ ...l, amount: round2(l.amount) }));

  const totalAssets = round2(lines.reduce((s, l) => s + l.amount, 0));
  const liabilities = round2(nonNeg(i.liabilities));
  const netWealth = round2(Math.max(0, totalAssets - liabilities));
  const aboveNisab = nisab > 0 && netWealth >= nisab;
  const rate = a.rate > 0 && a.rate <= 1 ? a.rate : ZAKAT_RATE;
  return {
    nisab: round2(nisab), nisabBasisUsed: basis, lines, totalAssets, liabilities, netWealth,
    aboveNisab, zakatDue: aboveNisab ? round2(netWealth * rate) : 0,
  };
}
