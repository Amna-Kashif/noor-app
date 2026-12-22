import { describe, it, expect } from "vitest";
import { prayerTimesFor, formatInZone, qiblaBearing, distanceToKaabaKm, nextPrayer, formatCountdown, type PrayerConfig } from "./prayer";
import { toHijri, ramadanInfo, upcomingEvents } from "./hijri";
import { calculateZakat, type ZakatInputs } from "./zakat";

const karachi: PrayerConfig = {
  latitude: 24.8607, longitude: 67.0011, method: "Karachi", madhab: "hanafi", highLatitudeRule: "auto",
};
const mins = (hhmm: string) => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };

describe("prayer times", () => {
  // Reference values fetched from api.aladhan.com on 2026-12-06 (method=1 Karachi, school=1 Hanafi):
  // Fajr 05:42 Sunrise 07:03 Dhuhr 12:23 Asr 16:07 Maghrib 17:43 Isha 19:04
  it("matches Aladhan reference for Karachi (±2 min)", () => {
    const t = prayerTimesFor(new Date(2026, 11, 6, 12), karachi);
    const ref = { fajr: "05:42", sunrise: "07:03", dhuhr: "12:23", asr: "16:07", maghrib: "17:43", isha: "19:04" } as const;
    for (const [k, v] of Object.entries(ref)) {
      const got = formatInZone(t[k as keyof typeof t], "Asia/Karachi");
      expect(Math.abs(mins(got) - mins(v)), `${k}: got ${got}, ref ${v}`).toBeLessThanOrEqual(2);
    }
  });

  it("Hanafi Asr is later than Shafi Asr", () => {
    const d = new Date(2026, 11, 6, 12);
    const h = prayerTimesFor(d, karachi).asr;
    const s = prayerTimesFor(d, { ...karachi, madhab: "shafi" }).asr;
    expect(h.getTime()).toBeGreaterThan(s.getTime());
  });

  it("applies manual minute adjustments", () => {
    const d = new Date(2026, 11, 6, 12);
    const a = prayerTimesFor(d, karachi).fajr.getTime();
    const b = prayerTimesFor(d, { ...karachi, adjustments: { fajr: 5 } }).fajr.getTime();
    expect(b - a).toBe(5 * 60_000);
  });

  it("next prayer rolls over to tomorrow's Fajr after Isha", () => {
    const t = prayerTimesFor(new Date(2026, 11, 6, 12), karachi);
    const after = new Date(t.isha.getTime() + 60_000);
    const n = nextPrayer(after, karachi);
    expect(n.name).toBe("fajr");
    expect(n.at.getTime()).toBeGreaterThan(after.getTime());
  });

  it("high-latitude rule yields valid Fajr/Isha in Helsinki in June", () => {
    const t = prayerTimesFor(new Date(2026, 5, 21, 12), { ...karachi, latitude: 60.17, longitude: 24.94, method: "MuslimWorldLeague", madhab: "shafi" });
    for (const d of Object.values(t)) expect(Number.isNaN(d.getTime())).toBe(false);
  });
  it("polar midnight sun: formatter shows an em dash instead of 'Invalid Date'", () => {
    expect(formatInZone(new Date(NaN), "UTC")).toBe("—");
  });
});

describe("qibla", () => {
  it("London bearing ≈ 119°", () => expect(qiblaBearing(51.5074, -0.1278)).toBeCloseTo(118.99, 0));
  it("Karachi bearing ≈ 267°", () => expect(qiblaBearing(24.8607, 67.0011)).toBeGreaterThan(265));
  it("distance Makkah→London ≈ 4,800 km", () => expect(distanceToKaabaKm(51.5074, -0.1278)).toBeGreaterThan(4700));
  it("distance at the Kaaba ≈ 0", () => expect(distanceToKaabaKm(21.422487, 39.826206)).toBeLessThan(0.01));
});

describe("hijri / ramadan", () => {
  // Aladhan reported 06-12-2026 = 26 Jumada al-akhirah 1448 (month 6)
  it("converts 6 Dec 2026 to 26 Jumada al-thani 1448", () => {
    const h = toHijri(2026, 12, 6);
    expect([h.year, h.month, h.day]).toEqual([1448, 6, 26]);
  });
  it("finds the next Ramadan (1448) in early 2027", () => {
    const r = ramadanInfo(new Date(2026, 11, 6));
    expect(r.hijriYear).toBe(1448);
    expect(r.start.getUTCFullYear()).toBe(2027);
    expect(r.isRamadan).toBe(false);
    expect(r.daysUntilStart).toBeGreaterThan(50);
    expect([29, 30]).toContain(r.length);
  });
  it("reports day number during Ramadan and Eid countdown", () => {
    const r0 = ramadanInfo(new Date(2026, 11, 6));
    const mid = new Date(r0.start.getUTCFullYear(), r0.start.getUTCMonth(), r0.start.getUTCDate() + 9, 15);
    const r = ramadanInfo(mid);
    expect(r.isRamadan).toBe(true);
    expect(r.dayNumber).toBe(10);
    expect(r.daysUntilEid).toBe(r.length - 9);
  });
  it("moon-sighting adjustment shifts the start by a day", () => {
    const a = ramadanInfo(new Date(2026, 11, 6), 0).start.getTime();
    const b = ramadanInfo(new Date(2026, 11, 6), -1).start.getTime();
    expect(Math.abs(a - b)).toBe(86_400_000);
  });
  it("lists upcoming events", () => {
    const ev = upcomingEvents(new Date(2026, 11, 6), 120).map((e) => e.event.key);
    expect(ev).toContain("ramadan");
  });
});

describe("zakat", () => {
  const base: ZakatInputs = {
    currency: "USD", goldPricePerGram: 100, silverPricePerGram: 1, cash: 0, bank: 0,
    goldGrams: 0, jewelleryGoldGrams: 0, silverGrams: 0, investments: 0, business: 0, receivables: 0, liabilities: 0,
  };
  const silver = { nisabBasis: "silver" as const, jewelleryZakatable: false, rate: 0.025 };
  it("is zero below nisab", () => {
    const r = calculateZakat({ ...base, cash: 500 }, silver); // silver nisab = 612.36
    expect(r.aboveNisab).toBe(false); expect(r.zakatDue).toBe(0);
  });
  it("2.5% of net wealth above nisab, liabilities deducted", () => {
    const r = calculateZakat({ ...base, cash: 8000, bank: 4000, liabilities: 2000 }, silver);
    expect(r.netWealth).toBe(10000); expect(r.zakatDue).toBe(250);
  });
  it("gold nisab basis is stricter than silver", () => {
    const i = { ...base, cash: 5000 };
    expect(calculateZakat(i, silver).aboveNisab).toBe(true);
    expect(calculateZakat(i, { ...silver, nisabBasis: "gold" }).aboveNisab).toBe(false); // 87.48*100=8748
  });
  it("jewellery counted only when assumption enabled", () => {
    const i = { ...base, jewelleryGoldGrams: 100 };
    expect(calculateZakat(i, silver).totalAssets).toBe(0);
    expect(calculateZakat(i, { ...silver, jewelleryZakatable: true }).totalAssets).toBe(10000);
  });
  it("ignores negative / NaN inputs", () => {
    const r = calculateZakat({ ...base, cash: -50, bank: NaN }, silver);
    expect(r.totalAssets).toBe(0);
  });
});

describe("format", () => { it("countdown", () => expect(formatCountdown(3_723_000)).toBe("01:02:03")); });
