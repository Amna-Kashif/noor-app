import { describe, expect, it } from "vitest";
import { addDays, dayRing, doneInPeriod, periodEnd, periodStart, progress, streaks, weekStart, type GoalLike, type LogLike } from "./habits";

const daily: GoalLike = { id: "d", frequency: "daily", target: 1 };
const log = (goalId: string, day: string, count = 1): LogLike => ({ goalId, day, count });
/** Logs for `n` consecutive days ending on `last` (inclusive). */
const run = (goalId: string, last: string, n: number, count = 1) => Array.from({ length: n }, (_, i) => log(goalId, addDays(last, -i), count));

describe("periods", () => {
  it("weeks start on Monday (ISO)", () => {
    expect(weekStart("2026-12-06")).toBe("2026-11-30"); // Sunday → previous Monday
    expect(weekStart("2026-12-07")).toBe("2026-12-07"); // Monday → itself
    expect(weekStart("2026-12-13")).toBe("2026-12-07");
    expect(periodEnd("weekly", "2026-12-07")).toBe("2026-12-13");
  });
  it("weeks cross month and year boundaries", () => {
    expect(weekStart("2027-01-01")).toBe("2026-12-28"); // Friday
    expect(periodEnd("weekly", "2026-12-30")).toBe("2027-01-03");
  });
  it("month start/end including leap years", () => {
    expect(periodStart("monthly", "2024-02-17")).toBe("2024-02-01");
    expect(periodEnd("monthly", "2024-02-17")).toBe("2024-02-29");
    expect(periodEnd("monthly", "2025-02-03")).toBe("2025-02-28");
    expect(periodEnd("monthly", "2000-02-10")).toBe("2000-02-29");
    expect(periodEnd("monthly", "2100-02-10")).toBe("2100-02-28");
    expect(periodEnd("monthly", "2026-12-06")).toBe("2026-12-31");
    expect(periodEnd("monthly", "2026-04-30")).toBe("2026-04-30");
  });
  it("daily periods are the day itself", () => {
    expect(periodStart("daily", "2026-12-06")).toBe("2026-12-06");
    expect(periodEnd("daily", "2026-12-06")).toBe("2026-12-06");
  });
  it("addDays handles leap day", () => {
    expect(addDays("2024-02-28", 1)).toBe("2024-02-29");
    expect(addDays("2024-02-29", 1)).toBe("2024-03-01");
    expect(addDays("2025-02-28", 1)).toBe("2025-03-01");
  });
});

describe("doneInPeriod / progress", () => {
  it("daily progress counts only that day and only that goal", () => {
    const logs = [log("d", "2026-12-06", 1), log("d", "2026-12-05", 3), log("other", "2026-12-06", 9)];
    expect(doneInPeriod(daily, logs, "2026-12-06")).toBe(1);
    expect(progress(daily, logs, "2026-12-06")).toEqual({ done: 1, target: 1, pct: 1, met: true });
    expect(progress(daily, logs, "2026-12-04")).toEqual({ done: 0, target: 1, pct: 0, met: false });
  });
  it("target > 1 gives partial progress and caps pct at 1", () => {
    const salah: GoalLike = { id: "s", frequency: "daily", target: 5 };
    expect(progress(salah, [log("s", "2026-12-06", 3)], "2026-12-06")).toMatchObject({ done: 3, pct: 0.6, met: false });
    expect(progress(salah, [log("s", "2026-12-06", 7)], "2026-12-06")).toMatchObject({ done: 7, pct: 1, met: true });
  });
  it("weekly progress sums Monday..Sunday", () => {
    const g: GoalLike = { id: "w", frequency: "weekly", target: 3 };
    const logs = [log("w", "2026-11-29"), log("w", "2026-11-30"), log("w", "2026-12-03"), log("w", "2026-12-06"), log("w", "2026-12-07")];
    // week of 2026-11-30 .. 2026-12-06 → 3 logs (29th is previous week, 7th next week)
    expect(progress(g, logs, "2026-12-02")).toMatchObject({ done: 3, met: true });
    expect(progress(g, logs, "2026-12-07")).toMatchObject({ done: 1, met: false });
  });
  it("monthly progress respects month boundaries in a leap year", () => {
    const g: GoalLike = { id: "m", frequency: "monthly", target: 2 };
    const logs = [log("m", "2024-01-31"), log("m", "2024-02-01"), log("m", "2024-02-29"), log("m", "2024-03-01")];
    expect(progress(g, logs, "2024-02-10")).toMatchObject({ done: 2, met: true });
    expect(progress(g, logs, "2024-03-15")).toMatchObject({ done: 1, met: false });
  });
  it("target of 0 never divides by zero", () => {
    expect(progress({ id: "z", frequency: "daily", target: 0 }, [], "2026-12-06").pct).toBe(0);
  });
});

describe("streaks", () => {
  const today = "2026-12-06";
  it("does not count today against you while it is still open", () => {
    expect(streaks(daily, run("d", "2026-12-05", 5), today).current).toBe(5);
  });
  it("includes today once done", () => {
    expect(streaks(daily, run("d", today, 6), today).current).toBe(6);
  });
  it("one missed day is forgiven with the default grace of 1", () => {
    const logs = [...run("d", "2026-12-05", 3), ...run("d", "2026-12-01", 4)]; // gap on 12-02
    expect(streaks(daily, logs, today).current).toBe(7);
    expect(streaks(daily, logs, today, 0).current).toBe(3);
  });
  it("two misses within 7 days end the rhythm with grace 1 but not with grace 2", () => {
    const logs = [...run("d", "2026-12-05", 2), ...run("d", "2026-12-02", 1), ...run("d", "2026-11-30", 3)]; // gaps 12-03, 12-01
    expect(streaks(daily, logs, today, 1).current).toBe(3);
    expect(streaks(daily, logs, today, 2).current).toBe(6);
  });
  it("misses further apart than 7 days are each forgiven", () => {
    const logs = [...run("d", "2026-12-05", 7), ...run("d", "2026-11-27", 7), ...run("d", "2026-11-19", 2)]; // gaps 11-28, 11-20
    expect(streaks(daily, logs, today, 1).current).toBe(16);
  });
  it("best is at least current and remembers older runs", () => {
    const logs = [...run("d", "2026-12-05", 2), ...run("d", "2026-11-20", 10)];
    const s = streaks(daily, logs, today, 0);
    expect(s.current).toBe(2);
    expect(s.best).toBe(10);
  });
  it("partial days (below target) do not count", () => {
    const g: GoalLike = { id: "s", frequency: "daily", target: 5 };
    const logs = [log("s", "2026-12-05", 5), log("s", "2026-12-04", 4), log("s", "2026-12-03", 5)];
    expect(streaks(g, logs, today, 0).current).toBe(1);
    expect(streaks(g, logs, today, 1).current).toBe(2);
  });
  it("weekly streak counts weeks", () => {
    const g: GoalLike = { id: "w", frequency: "weekly", target: 1 };
    const logs = [log("w", "2026-11-25"), log("w", "2026-11-18"), log("w", "2026-11-11")];
    expect(streaks(g, logs, today, 0).current).toBe(3); // current week open, 3 previous weeks met
  });
  it("monthly streak across a year boundary", () => {
    const g: GoalLike = { id: "m", frequency: "monthly", target: 1 };
    const logs = [log("m", "2027-01-10"), log("m", "2026-12-31"), log("m", "2026-11-01")];
    expect(streaks(g, logs, "2027-01-15", 0).current).toBe(3);
  });
  it("no logs → zero", () => {
    expect(streaks(daily, [], today)).toEqual({ current: 0, best: 0 });
  });
});

describe("dayRing", () => {
  it("counts only active daily goals", () => {
    const goals: GoalLike[] = [
      { id: "a", frequency: "daily", target: 1 },
      { id: "b", frequency: "daily", target: 2 },
      { id: "p", frequency: "daily", target: 1, active: false },
      { id: "w", frequency: "weekly", target: 1 },
      { id: "m", frequency: "monthly", target: 1 },
    ];
    const logs = [log("a", "2026-12-06"), log("b", "2026-12-06", 1), log("p", "2026-12-06"), log("w", "2026-12-06"), log("m", "2026-12-06")];
    expect(dayRing(goals, logs, "2026-12-06")).toEqual({ met: 1, total: 2, pct: 0.5 });
    expect(dayRing(goals, [...logs, log("b", "2026-12-06", 1)], "2026-12-06")).toEqual({ met: 2, total: 2, pct: 1 });
  });
  it("is empty-safe", () => {
    expect(dayRing([], [], "2026-12-06")).toEqual({ met: 0, total: 0, pct: 0 });
    expect(dayRing([{ id: "p", frequency: "daily", target: 1, active: false }], [], "2026-12-06").pct).toBe(0);
  });
});
