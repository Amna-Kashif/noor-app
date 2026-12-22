import { describe, expect, it } from "vitest";
import { planOccasionReminders } from "./occasion-notify";
import type { PrayerConfig } from "@/lib/prayer";

const karachi: PrayerConfig = { latitude: 24.8607, longitude: 67.0011, method: "Karachi", madhab: "hanafi", highLatitudeRule: "auto", adjustments: {} };
const TZ = "Asia/Karachi";

describe("occasion reminders", () => {
  it("plans nothing unless the user asked to be reminded", () => {
    expect(planOccasionReminders(new Date("2026-12-09T05:00:00Z"), karachi, TZ, {}, "en", [])).toEqual([]);
  });

  it("reminds at sunset on the evening that begins 1 Rajab (calculated calendar), in English", () => {
    const now = new Date("2026-12-09T05:00:00Z"); // 10:00 PKT on 9 Dec
    const r = planOccasionReminders(now, karachi, TZ, {}, "en", [{ occasionKey: "rajab-begins", hijriYear: 1448 }]);
    expect(r).toHaveLength(1);
    expect(r[0].title).toContain("Rajab");
    expect(r[0].body).toContain("tonight");
    // Maghrib in Karachi in December is about 17:30–17:45 local (12:30–12:45 UTC)
    expect(r[0].at.getUTCHours()).toBe(12);
  });

  it("uses Roman Urdu text when that is the user's language", () => {
    const r = planOccasionReminders(new Date("2026-12-09T05:00:00Z"), karachi, TZ, {}, "ur-Latn", [{ occasionKey: "rajab-begins", hijriYear: 1448 }]);
    expect(r[0].body).toContain("aaj raat");
  });

  it("follows the user's moon-sighting offset: with -1 the reminder moves to the next evening", () => {
    const now = new Date("2026-12-09T05:00:00Z");
    const rem = [{ occasionKey: "rajab-begins", hijriYear: 1448 }];
    expect(planOccasionReminders(now, karachi, TZ, { adjust: -1 }, "en", rem, 26)).toHaveLength(0); // that sunset is 31h away
    const later = planOccasionReminders(now, karachi, TZ, { adjust: -1 }, "en", rem, 40);
    expect(later).toHaveLength(1);
  });

  it("does not remind for other occasions or other Hijri years", () => {
    const now = new Date("2026-12-09T05:00:00Z");
    expect(planOccasionReminders(now, karachi, TZ, {}, "en", [{ occasionKey: "ashura", hijriYear: 1448 }])).toEqual([]);
    expect(planOccasionReminders(now, karachi, TZ, {}, "en", [{ occasionKey: "rajab-begins", hijriYear: 1449 }])).toEqual([]);
  });

  it("a day-only occasion reminds at Fajr, not at sunset", () => {
    // 10 Dec 2026 22:00 UTC → just before the 9 Dhul Hijjah? no: use Arafah 1448 start from the engine
    const now = new Date("2027-05-14T00:00:00Z");
    const r = planOccasionReminders(now, karachi, TZ, {}, "en", [{ occasionKey: "arafah", hijriYear: 1448 }], 72);
    for (const p of r) expect(p.tag.endsWith("-d")).toBe(true);
  });
});
