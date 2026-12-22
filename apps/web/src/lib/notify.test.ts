import { describe, it, expect } from "vitest";
import { planNotifications } from "@/client/notify";
import { rateLimit } from "@/server/rate-limit";
import { ramadanInfo } from "./hijri";
import { DEFAULTS } from "@/client/settings";
import type { PrayerConfig } from "./prayer";

const cfg: PrayerConfig = { latitude: 24.8607, longitude: 67.0011, method: "Karachi", madhab: "hanafi", highLatitudeRule: "auto" };

describe("notification planner", () => {
  it("plans prayer reminders only in the future and in order", () => {
    const now = new Date(2026, 11, 6, 13, 0);
    const plan = planNotifications(now, cfg, DEFAULTS.notify, 0, 12);
    expect(plan.length).toBeGreaterThan(0);
    for (const p of plan) expect(p.at.getTime()).toBeGreaterThan(now.getTime());
    expect([...plan].sort((a, b) => a.at.getTime() - b.at.getTime())).toEqual(plan);
  });

  it("does not plan suhoor/iftar outside Ramadan, but does during it", () => {
    const outside = planNotifications(new Date(2026, 11, 6, 13, 0), cfg, DEFAULTS.notify, 0, 30);
    expect(outside.some((p) => p.tag.startsWith("suhoor") || p.tag.startsWith("iftar"))).toBe(false);
    const r = ramadanInfo(new Date(2026, 11, 6));
    const inside = new Date(r.start.getUTCFullYear(), r.start.getUTCMonth(), r.start.getUTCDate() + 3, 10, 0);
    const plan = planNotifications(inside, cfg, DEFAULTS.notify, 0, 30);
    expect(plan.some((p) => p.tag.startsWith("suhoor"))).toBe(true);
    expect(plan.some((p) => p.tag.startsWith("iftar"))).toBe(true);
  });

  it("respects disabled toggles and lead times", () => {
    const now = new Date(2026, 11, 6, 0, 5);
    const none = planNotifications(now, cfg, { ...DEFAULTS.notify, prayer: false }, 0, 24);
    expect(none).toHaveLength(0);
    const lead0 = planNotifications(now, cfg, { ...DEFAULTS.notify, prayerLead: 0 }, 0, 24).find((p) => p.tag === "prayer-fajr-0")!;
    const lead15 = planNotifications(now, cfg, { ...DEFAULTS.notify, prayerLead: 15 }, 0, 24).find((p) => p.tag === "prayer-fajr-0")!;
    expect(lead0.at.getTime() - lead15.at.getTime()).toBe(15 * 60_000);
  });

  it("survives a DST transition day (New York, spring forward 2027-03-14)", () => {
    const ny: PrayerConfig = { ...cfg, latitude: 40.7128, longitude: -74.006, method: "NorthAmerica", madhab: "shafi" };
    const plan = planNotifications(new Date(2027, 2, 13, 20, 0), ny, DEFAULTS.notify, 0, 30);
    const fajrs = plan.filter((p) => p.tag.startsWith("prayer-fajr"));
    expect(fajrs.length).toBeGreaterThan(0);
    for (const p of plan) expect(Number.isNaN(p.at.getTime())).toBe(false);
  });
});

describe("rate limiter", () => {
  it("allows up to max per window then blocks, then resets", () => {
    const k = "t:" + Math.random();
    for (let i = 0; i < 3; i++) expect(rateLimit(k, 3, 1000, 0)).toBe(true);
    expect(rateLimit(k, 3, 1000, 10)).toBe(false);
    expect(rateLimit(k, 3, 1000, 1500)).toBe(true);
  });
  it("keys are independent per user", () => {
    expect(rateLimit("a", 1, 1000, 0)).toBe(true);
    expect(rateLimit("b", 1, 1000, 0)).toBe(true);
  });
});
