import { describe, expect, it } from "vitest";
import { islamicNow, serialOf, serialOfHijri, ymdOf } from "@/lib/hijri-engine";
import { OCCASIONS, entryById } from "./occasions";
import { happeningNow, popupCandidate, upcomingOccasions } from "./occasions-resolve";

const tz = "Asia/Karachi";
const at = (iso: string, maghrib: string, fajr?: string) => islamicNow(new Date(iso), { tz, maghrib: new Date(maghrib), fajr: fajr ? new Date(fajr) : undefined });
const ymd = (s: number) => { const x = ymdOf(s); return `${x.y}-${String(x.m).padStart(2, "0")}-${String(x.d).padStart(2, "0")}`; };

describe("occasion content integrity", () => {
  it("has unique ids and every month link is 1-12", () => {
    const ids = OCCASIONS.map((o) => o.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const o of OCCASIONS) { expect(o.month).toBeGreaterThanOrEqual(1); expect(o.month).toBeLessThanOrEqual(12); }
  });
  it("every entry id points at a real, sourced entry", () => {
    for (const o of OCCASIONS) {
      expect(o.entries.length, o.id).toBeGreaterThan(0);
      for (const id of o.entries) { const e = entryById(id); expect(e, `${o.id} → ${id}`).toBeDefined(); expect(e!.sources.length).toBeGreaterThan(0); }
    }
  });
  it("English and Roman Urdu both exist for every text field", () => {
    const fields = ["title", "tagline", "about", "dateNote", "avoid", "reflection", "review"] as const;
    for (const o of OCCASIONS) {
      for (const f of fields) { expect(o[f].en.length, `${o.id}.${f}`).toBeGreaterThan(3); expect(o[f]["ur-Latn"]?.length, `${o.id}.${f} ur`).toBeGreaterThan(3); }
      for (const e of o.established) { expect(e.sources.length).toBeGreaterThan(0); expect(e.text["ur-Latn"]).toBeTruthy(); }
      for (const r of o.related) { expect(r.href.startsWith("/")).toBe(true); expect(r.label["ur-Latn"]).toBeTruthy(); }
    }
  });
  it("makes no reward promise, prayer count or fixed Surah for a night", () => {
    const bad = /(\b\d+ rak'?ahs?\b|will be forgiven all|equal to \d+ )/i;
    for (const o of OCCASIONS) for (const f of [o.about.en, o.avoid.en.replace(/such as a set number of rak'ahs/i, ""), o.reflection.en]) expect(f, o.id).not.toMatch(bad);
  });
  it("sensitive nights say plainly that no specific act is established", () => {
    for (const id of ["shab-e-miraj", "shab-e-barat", "rajab-begins"]) {
      const o = OCCASIONS.find((x) => x.id === id)!;
      expect(o.status === "scholarlyDifference" || o.avoid.en.toLowerCase().includes("no authentic")).toBe(true);
      expect(o.avoid.en.length).toBeGreaterThan(60);
    }
  });
  it("stores no Quranic Arabic: the only Arabic is an occasion name", () => {
    for (const o of OCCASIONS) if (o.arabic) expect(o.arabic.length).toBeLessThan(40);
  });
});

describe("dates are computed, not stored", () => {
  it("Shab-e-Mi'raj (27 Rajab 1448) and Shab-e-Bara'at (15 Sha'ban 1448) resolve to dated nights", () => {
    expect(ymd(serialOfHijri({ y: 1448, m: 7, d: 27 })!)).toBe("2027-01-05");
    const now = at("2026-12-09T05:00:00Z", "2026-12-09T12:20:00Z");
    const list = upcomingOccasions(now, {});
    const miraj = list.find((u) => u.occasion.id === "shab-e-miraj")!;
    expect(ymd(miraj.occ.start)).toBe("2027-01-05");
    expect(miraj.phase.days).toBe(27);
    const barat = list.find((u) => u.occasion.id === "shab-e-barat")!;
    expect(ymd(barat.occ.start)).toBe("2027-01-23");
  });
  it("the offset moves every occasion together", () => {
    const now = at("2026-12-09T05:00:00Z", "2026-12-09T12:20:00Z");
    const base = upcomingOccasions(now, {}).find((u) => u.occasion.id === "shab-e-miraj")!;
    const behind = upcomingOccasions(now, { adjust: -1 }).find((u) => u.occasion.id === "shab-e-miraj")!;
    expect(behind.occ.start - base.occ.start).toBe(1);
  });
  it("Ramadan 1448 starts around 8 Feb 2027 on the calculated calendar", () => {
    const r = upcomingOccasions(at("2026-12-09T05:00:00Z", "2026-12-09T12:20:00Z"), {}).find((u) => u.occasion.id === "ramadan-begins")!;
    expect(ymd(r.occ.start)).toBe("2027-02-08");
  });
  it("weekly and monthly occasions return only their next occurrence", () => {
    const list = upcomingOccasions(at("2026-12-09T05:00:00Z", "2026-12-09T12:20:00Z"), {});
    expect(list.filter((u) => u.occasion.id === "jumuah")).toHaveLength(1);
    expect(list.filter((u) => u.occasion.id === "white-days")).toHaveLength(1);
  });
});

describe("the 1 Rajab scenario (evening of 9 Dec 2026 on the calculated calendar)", () => {
  const maghrib = "2026-12-09T12:20:00Z";
  it("the afternoon before: tomorrow, and the first night begins at sunset", () => {
    const list = upcomingOccasions(at("2026-12-09T05:00:00Z", maghrib), {});
    const r = list.find((u) => u.occasion.id === "rajab-begins")!;
    expect(r.phase.kind).toBe("tomorrow");
    expect(r.phase.nightBeginsAtSunset).toBe(true);
    expect(popupCandidate(list, () => undefined, 3)?.occasion.id).toBe("rajab-begins");
  });
  it("after Maghrib: tonight is the first night of Rajab", () => {
    const list = upcomingOccasions(at("2026-12-09T17:00:00Z", maghrib), {});
    expect(happeningNow(list).map((u) => u.occasion.id)).toContain("rajab-begins");
    expect(list.find((u) => u.occasion.id === "rajab-begins")!.phase.kind).toBe("tonight");
  });
  it("with a -1 sighting offset the first night is still a day away", () => {
    const list = upcomingOccasions(at("2026-12-09T17:00:00Z", maghrib), { adjust: -1 });
    expect(list.find((u) => u.occasion.id === "rajab-begins")!.phase.kind).toBe("tomorrow");
  });
});

describe("popup rules", () => {
  const maghrib = "2026-12-09T12:20:00Z";
  const list = () => upcomingOccasions(at("2026-12-09T05:00:00Z", maghrib), {});
  it("is silent when nothing is within the lead window", () => {
    const far = upcomingOccasions(at("2026-10-01T05:00:00Z", "2026-10-01T12:30:00Z"), {});
    expect(popupCandidate(far, () => undefined, 3)).toBeNull();
  });
  it("does not repeat once viewed or dismissed, for that Hijri year", () => {
    const l = list();
    const first = popupCandidate(l, () => undefined, 3)!;
    expect(popupCandidate(l, (k) => (k === first.key ? { viewedAt: "2026-12-09T05:00:00Z" } : undefined), 3)?.key).not.toBe(first.key);
    expect(popupCandidate(l, (k) => (k === first.key ? { dismissedAt: "2026-12-09T05:00:00Z" } : undefined), 3)?.key).not.toBe(first.key);
  });
  it("never pops up for weekly or monthly habits", () => {
    const friday = upcomingOccasions(at("2026-12-10T14:00:00Z", "2026-12-10T12:21:00Z"), {}); // Thursday evening = Jumu'ah night
    for (const u of friday) if (u.occasion.id === "jumuah" || u.occasion.id === "white-days") expect(popupCandidate([u], () => undefined, 14)).toBeNull();
  });
  it("a new Hijri year is a new key, so next year's Rajab can show again", () => {
    const k = list().find((u) => u.occasion.id === "rajab-begins")!.key;
    expect(k).toBe("rajab-begins:1448");
    expect(serialOf({ y: 2026, m: 12, d: 9 })).toBeGreaterThan(0);
  });
});
