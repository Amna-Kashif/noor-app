/**
 * Habit maths (pure, testable). Design principle: encourage consistency without guilt — a streak survives
 * an occasional missed day (rest/grace days) and we always show a "best" alongside the current streak.
 */
export type Frequency = "daily" | "weekly" | "monthly";
export interface GoalLike { id: string; frequency: Frequency; target: number; active?: boolean }
export interface LogLike { goalId: string; day: string; count: number }

const MS = 86_400_000;
const t = (k: string) => Date.parse(k + "T00:00:00Z");
export const toKey = (ms: number) => new Date(ms).toISOString().slice(0, 10);
export const addDays = (k: string, n: number) => toKey(t(k) + n * MS);

/** Monday-based week start (ISO weeks). */
export function weekStart(k: string) { const dow = (new Date(t(k)).getUTCDay() + 6) % 7; return addDays(k, -dow); }
export function periodStart(freq: Frequency, k: string) { return freq === "daily" ? k : freq === "weekly" ? weekStart(k) : k.slice(0, 7) + "-01"; }
export function periodEnd(freq: Frequency, k: string) {
  if (freq === "daily") return k;
  if (freq === "weekly") return addDays(weekStart(k), 6);
  const [y, m] = k.split("-").map(Number); return toKey(Date.UTC(y, m, 0));
}
const prevPeriodStart = (freq: Frequency, start: string) => periodStart(freq, addDays(start, -1));

/** Completions of a goal within the period containing `day`. */
export function doneInPeriod(goal: GoalLike, logs: LogLike[], day: string) {
  const a = periodStart(goal.frequency, day), b = periodEnd(goal.frequency, day);
  return logs.filter((l) => l.goalId === goal.id && l.day >= a && l.day <= b).reduce((n, l) => n + l.count, 0);
}
export function progress(goal: GoalLike, logs: LogLike[], day: string) {
  const done = doneInPeriod(goal, logs, day);
  return { done, target: goal.target, pct: Math.min(1, done / Math.max(1, goal.target)), met: done >= goal.target };
}

/**
 * Current and best streak, in periods (days / weeks / months).
 * `grace` = how many unmet periods are forgiven inside any run of 7 periods (default 1) so a single missed day
 * never resets the streak. The current period is not counted against you until it has ended.
 */
export function streaks(goal: GoalLike, logs: LogLike[], today: string, grace = 1, lookback = 400) {
  const mine = logs.filter((l) => l.goalId === goal.id);
  const metAt = (start: string) => doneInPeriod(goal, mine, start) >= goal.target;
  let cur = periodStart(goal.frequency, today);
  const starts: string[] = [];
  for (let i = 0; i < lookback; i++) { starts.push(cur); cur = prevPeriodStart(goal.frequency, cur); }
  // starts[0] is the (possibly unfinished) current period; evaluate newest → oldest
  const results = starts.map((s, i) => ({ s, met: metAt(s), open: i === 0 }));
  const run = (from: number) => {
    let count = 0, used: number[] = [];
    for (let i = from; i < results.length; i++) {
      const r = results[i];
      if (r.met) { count++; continue; }
      if (r.open) continue; // today isn't over yet — don't penalise
      used = used.filter((u) => i - u < 7);
      if (used.length < grace) { used.push(i); continue; }
      break;
    }
    return count;
  };
  const current = run(0);
  let best = 0;
  for (let i = 0; i < results.length; i++) if (results[i].met) { best = Math.max(best, run(i)); }
  return { current, best: Math.max(best, current) };
}

/** Summary across all of a user's active goals for one day: how many daily goals were met. */
export function dayRing(goals: GoalLike[], logs: LogLike[], day: string) {
  const daily = goals.filter((g) => g.active !== false && g.frequency === "daily");
  const met = daily.filter((g) => doneInPeriod(g, logs, day) >= g.target).length;
  return { met, total: daily.length, pct: daily.length ? met / daily.length : 0 };
}
