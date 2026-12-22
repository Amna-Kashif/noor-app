import { describe, expect, it } from "vitest";
import {
  dayRatio, lastWeeks, logFor, monthGrid, movePositions, nextPosition, parseGrace, promptIndex, scopeSummary, shiftMonth,
  sortGoals, toGoal, toLog, validateDraft, weekRatio,
} from "./model";
import type { GoalLike, LogLike } from "@/lib/habits";

const log = (goalId: string, day: string, count = 1): LogLike => ({ goalId, day, count });

describe("row coercion", () => {
  it("fills safe defaults", () => {
    expect(toGoal({ id: "a", title: "X", frequency: "yearly", target: 0 })).toMatchObject({ frequency: "daily", target: 1, unit: "times", active: true, position: 0, presetKey: null });
    expect(toGoal({ id: "a", title: "X", active: false, position: 3 })).toMatchObject({ active: false, position: 3 });
    expect(toLog({ id: "l", goalId: "a", day: "2026-12-06" })).toMatchObject({ count: 0, note: null });
  });
});

describe("ordering", () => {
  const gs = [{ id: "a", position: 0, title: "A" }, { id: "b", position: 1, title: "B" }, { id: "c", position: 2, title: "C" }];
  it("moves up and down and normalises positions", () => {
    expect(movePositions(gs, "b", -1)).toEqual([["b", 0], ["a", 1]]);
    expect(movePositions(gs, "b", 1)).toEqual([["c", 1], ["b", 2]]);
    expect(movePositions(gs, "a", -1)).toEqual([]);
    expect(movePositions(gs, "c", 1)).toEqual([]);
  });
  it("normalises duplicate positions", () => {
    const dup = [{ id: "a", position: 5, title: "A" }, { id: "b", position: 5, title: "B" }];
    expect(movePositions(dup, "b", -1)).toEqual([["b", 0], ["a", 1]]);
  });
  it("sorts and finds next position", () => {
    expect(sortGoals([gs[2], gs[0], gs[1]]).map((g) => g.id)).toEqual(["a", "b", "c"]);
    expect(nextPosition(gs)).toBe(3);
    expect(nextPosition([])).toBe(0);
  });
});

describe("logFor", () => {
  it("returns the row for goal+day, preferring the larger count on duplicates", () => {
    const logs = [{ id: "1", goalId: "a", day: "2026-12-06", count: 1 }, { id: "2", goalId: "a", day: "2026-12-06", count: 3 }, { id: "3", goalId: "b", day: "2026-12-06", count: 9 }];
    expect(logFor(logs, "a", "2026-12-06")?.id).toBe("2");
    expect(logFor(logs, "a", "2026-12-05")).toBeUndefined();
  });
});

describe("grace", () => {
  it("parses 0/1/2 and defaults to 1", () => {
    expect(parseGrace("0")).toBe(0);
    expect(parseGrace("2")).toBe(2);
    expect(parseGrace(null)).toBe(1);
    expect(parseGrace("7")).toBe(1);
    expect(parseGrace("")).toBe(1);
  });
});

describe("monthGrid", () => {
  it("starts weeks on Monday", () => {
    const g = monthGrid("2026-12"); // Dec 1 2026 is a Tuesday
    expect(g[0]).toEqual([null, "2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05", "2026-12-06"]);
    expect(g.flat().filter(Boolean)).toHaveLength(31);
    expect(g.every((w) => w.length === 7)).toBe(true);
  });
  it("handles leap February", () => {
    expect(monthGrid("2024-02").flat().filter(Boolean)).toHaveLength(29);
    expect(monthGrid("2025-02").flat().filter(Boolean)).toHaveLength(28);
    expect(monthGrid("2021-02")).toHaveLength(4); // Feb 2021 starts Monday, 28 days → exactly 4 rows
  });
  it("shifts months across years", () => {
    expect(shiftMonth("2026-12", 1)).toBe("2027-01");
    expect(shiftMonth("2027-01", -1)).toBe("2026-12");
    expect(shiftMonth("2024-03", -1)).toBe("2024-02");
  });
});

describe("ratios", () => {
  const goals: GoalLike[] = [{ id: "a", frequency: "daily", target: 1 }, { id: "b", frequency: "daily", target: 1 }, { id: "w", frequency: "weekly", target: 2 }, { id: "p", frequency: "daily", target: 1, active: false }];
  it("dayRatio uses active daily goals, null without any", () => {
    expect(dayRatio(goals, [log("a", "2026-12-06"), log("p", "2026-12-06")], "2026-12-06")).toBe(0.5);
    expect(dayRatio([{ id: "w", frequency: "weekly", target: 1 }], [], "2026-12-06")).toBeNull();
  });
  it("weekRatio counts days so far plus weekly goals", () => {
    // today Wed 2026-12-02 → 3 days × 2 daily goals + 1 weekly unit = 7 units
    const logs = [log("a", "2026-11-30"), log("b", "2026-11-30"), log("a", "2026-12-01"), log("w", "2026-12-01", 2)];
    expect(weekRatio(goals, logs, "2026-11-30", "2026-12-02")).toBeCloseTo(4 / 7);
    expect(weekRatio(goals, logs, "2026-12-07", "2026-12-02")).toBeNull();
    expect(weekRatio([], logs, "2026-11-30", "2026-12-02")).toBeNull();
  });
  it("lastWeeks returns Monday starts, oldest first", () => {
    const w = lastWeeks("2026-12-06", 12);
    expect(w).toHaveLength(12);
    expect(w[11]).toBe("2026-11-30");
    expect(w[0]).toBe("2026-09-14");
  });
});

describe("scopeSummary", () => {
  const today = "2026-12-06";
  it("daily goal in week/month scope counts met days", () => {
    const g: GoalLike = { id: "a", frequency: "daily", target: 1 };
    const logs = [log("a", "2026-11-30"), log("a", "2026-12-01"), log("a", "2026-11-29")];
    expect(scopeSummary(g, logs, today, "week")).toEqual({ met: 2, total: 7, unit: "days" });
    expect(scopeSummary(g, logs, today, "month")).toEqual({ met: 1, total: 31, unit: "days" });
  });
  it("weekly goal in month scope counts weeks starting in the month", () => {
    const g: GoalLike = { id: "w", frequency: "weekly", target: 1 };
    // Mondays in Dec 2026: 7, 14, 21, 28
    expect(scopeSummary(g, [log("w", "2026-12-08")], "2026-12-20", "month")).toEqual({ met: 1, total: 4, unit: "weeks" });
    expect(scopeSummary(g, [log("w", "2026-12-03")], today, "week")).toEqual({ met: 1, total: 1, unit: "count" });
  });
  it("monthly goal uses progress() and caps at target", () => {
    const g: GoalLike = { id: "m", frequency: "monthly", target: 2 };
    expect(scopeSummary(g, [log("m", "2026-12-01", 5)], today, "month")).toEqual({ met: 2, total: 2, unit: "count" });
  });
});

describe("misc", () => {
  it("promptIndex is deterministic and in range", () => {
    expect(promptIndex("2026-12-06", 4)).toBe(promptIndex("2026-12-06", 4));
    expect(promptIndex("2026-12-07", 4)).toBe((promptIndex("2026-12-06", 4) + 1) % 4);
    for (const d of ["1970-01-01", "1969-12-31", "2026-12-06"]) { const i = promptIndex(d, 3); expect(i).toBeGreaterThanOrEqual(0); expect(i).toBeLessThan(3); }
  });
  it("validateDraft enforces schema limits", () => {
    const ok = { title: "Walk", frequency: "daily" as const, target: "1", unit: "times", reminderTime: "" };
    expect(validateDraft(ok)).toEqual({});
    expect(validateDraft({ ...ok, title: " " })).toEqual({ title: "required" });
    expect(validateDraft({ ...ok, title: " " }, false)).toEqual({});
    expect(validateDraft({ ...ok, title: "x".repeat(161) })).toEqual({ title: "tooLong" });
    expect(validateDraft({ ...ok, target: "0" }).target).toBe("range");
    expect(validateDraft({ ...ok, target: "1.5" }).target).toBe("range");
    expect(validateDraft({ ...ok, target: "10001" }).target).toBe("range");
    expect(validateDraft({ ...ok, unit: "" }).unit).toBe("required");
    expect(validateDraft({ ...ok, reminderTime: "24:00" }).reminderTime).toBe("time");
    expect(validateDraft({ ...ok, reminderTime: "06:30" })).toEqual({});
  });
});
