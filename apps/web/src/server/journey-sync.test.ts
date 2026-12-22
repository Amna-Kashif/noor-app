import { beforeAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import * as s from "@/db/schema";
import { createTestDb, makeUser } from "./test-db";
import { exportUserData, pullChanges, pushChanges } from "./sync";

let db: Awaited<ReturnType<typeof createTestDb>>;
const id = () => crypto.randomUUID();
const iso = (ms = 0) => new Date(Date.now() + ms).toISOString();

beforeAll(async () => {
  db = await createTestDb();
  await makeUser(db, "alice");
  await makeUser(db, "bob");
});

describe("journey: habit goals and logs", () => {
  it("stores a goal and a log, and keeps one log per goal+day (natural key)", async () => {
    const goalId = id();
    const [g] = await pushChanges(db, "alice", [{ entity: "habitGoals", id: goalId, modifiedAt: iso(), data: { presetKey: "quran", title: "Read Quran", frequency: "daily", target: 1, unit: "times", active: true, position: 0 } }]);
    expect(g.status).toBe("applied");
    const [l1] = await pushChanges(db, "alice", [{ entity: "habitLogs", id: id(), modifiedAt: iso(), data: { goalId, day: "2027-03-01", count: 1 } }]);
    expect(l1.status).toBe("applied");
    // a second device logs the same goal+day with a different client id: it must merge, not duplicate
    const [l2] = await pushChanges(db, "alice", [{ entity: "habitLogs", id: id(), modifiedAt: iso(2000), data: { goalId, day: "2027-03-01", count: 3 } }]);
    expect(["applied", "superseded"]).toContain(l2.status);
    const rows = await db.select().from(s.habitLogs).where(eq(s.habitLogs.goalId, goalId));
    expect(rows.filter((r) => r.day === "2027-03-01" && !r.deletedAt)).toHaveLength(1);
  });

  it("rejects invalid goals and logs (server-side validation)", async () => {
    const bad = await pushChanges(db, "alice", [
      { entity: "habitGoals", id: id(), modifiedAt: iso(), data: { title: "", frequency: "daily", target: 1, unit: "times" } },
      { entity: "habitGoals", id: id(), modifiedAt: iso(), data: { title: "x", frequency: "hourly", target: 1, unit: "times" } },
      { entity: "habitGoals", id: id(), modifiedAt: iso(), data: { title: "x", frequency: "daily", target: 0, unit: "times" } },
      { entity: "habitGoals", id: id(), modifiedAt: iso(), data: { title: "x", frequency: "daily", target: 1, unit: "times", reminderTime: "25:99" } },
      { entity: "habitLogs", id: id(), modifiedAt: iso(), data: { goalId: "not-a-uuid", day: "2027-03-01", count: 1 } },
      { entity: "habitLogs", id: id(), modifiedAt: iso(), data: { goalId: id(), day: "03/01/2027", count: 1 } },
    ]);
    expect(bad.every((r) => r.status === "rejected")).toBe(true);
  });

  it("does not let another user touch or read someone else's goals", async () => {
    const goalId = id();
    await pushChanges(db, "alice", [{ entity: "habitGoals", id: goalId, modifiedAt: iso(), data: { title: "Private goal", frequency: "daily", target: 1, unit: "times" } }]);
    const [hijack] = await pushChanges(db, "bob", [{ entity: "habitGoals", id: goalId, modifiedAt: iso(5000), data: { title: "Hijacked", frequency: "daily", target: 1, unit: "times" } }]);
    expect(hijack.status).toBe("rejected");
    const [row] = await db.select().from(s.habitGoals).where(eq(s.habitGoals.id, goalId));
    expect(row.title).toBe("Private goal");
    expect(row.userId).toBe("alice");
    const bobs = await pullChanges(db, "bob", null);
    expect(bobs.changes.every((c) => c.row.userId === "bob")).toBe(true);
  });
});

describe("journey: learning items, quizzes, journal", () => {
  it("keeps one learning row per (kind, itemKey) and enforces box range", async () => {
    await pushChanges(db, "alice", [{ entity: "learningItems", id: id(), modifiedAt: iso(), data: { kind: "name", itemKey: "12", status: "learned", box: 1, dueDate: "2027-03-02", correct: 0, wrong: 0 } }]);
    await pushChanges(db, "alice", [{ entity: "learningItems", id: id(), modifiedAt: iso(3000), data: { kind: "name", itemKey: "12", status: "learned", box: 2, dueDate: "2027-03-05", correct: 1, wrong: 0 } }]);
    const rows = await db.select().from(s.learningItems).where(eq(s.learningItems.userId, "alice"));
    expect(rows.filter((r) => r.kind === "name" && r.itemKey === "12" && !r.deletedAt)).toHaveLength(1);
    const [bad] = await pushChanges(db, "alice", [{ entity: "learningItems", id: id(), modifiedAt: iso(), data: { kind: "name", itemKey: "13", status: "learned", box: 9 } }]);
    expect(bad.status).toBe("rejected");
    const [badKind] = await pushChanges(db, "alice", [{ entity: "learningItems", id: id(), modifiedAt: iso(), data: { kind: "nonsense", itemKey: "1", status: "learned", box: 1 } }]);
    expect(badKind.status).toBe("rejected");
  });

  it("accepts quiz attempts but rejects a score above the total", async () => {
    const [ok] = await pushChanges(db, "alice", [{ entity: "quizAttempts", id: id(), modifiedAt: iso(), data: { day: "2027-03-01", kind: "names", score: 7, total: 10 } }]);
    const [bad] = await pushChanges(db, "alice", [{ entity: "quizAttempts", id: id(), modifiedAt: iso(), data: { day: "2027-03-01", kind: "names", score: 11, total: 10 } }]);
    expect(ok.status).toBe("applied");
    expect(bad.status).toBe("rejected");
  });

  it("stores journal entries, validates their kind, and includes new tables in the user export", async () => {
    const [ok] = await pushChanges(db, "alice", [{ entity: "journalEntries", id: id(), modifiedAt: iso(), data: { day: "2027-03-01", kind: "gratitude", body: "Alhamdulillah for a calm day" } }]);
    const [bad] = await pushChanges(db, "alice", [{ entity: "journalEntries", id: id(), modifiedAt: iso(), data: { day: "2027-03-01", kind: "diary", body: "x" } }]);
    const [empty] = await pushChanges(db, "alice", [{ entity: "journalEntries", id: id(), modifiedAt: iso(), data: { day: "2027-03-01", kind: "dua", body: "" } }]);
    expect(ok.status).toBe("applied");
    expect(bad.status).toBe("rejected");
    expect(empty.status).toBe("rejected");
    const data = (await exportUserData(db, "alice")) as unknown as Record<string, Record<string, unknown[]> | unknown[]>;
    const flat = JSON.stringify(data);
    expect(flat).toContain("Alhamdulillah for a calm day");
    expect(flat).toContain("Private goal");
    const bobExport = JSON.stringify(await exportUserData(db, "bob"));
    expect(bobExport).not.toContain("Private goal");
  });
});

describe("journey: preferences", () => {
  it("accepts Roman Urdu as the saved language", async () => {
    const [row] = await db.insert(s.preferences).values({ userId: "alice", language: "ur-Latn", onboarded: true, interests: ["quran", "names"] }).onConflictDoUpdate({ target: s.preferences.userId, set: { language: "ur-Latn", onboarded: true, interests: ["quran", "names"] } }).returning();
    expect(row.language).toBe("ur-Latn");
    expect(row.onboarded).toBe(true);
    await expect(db.update(s.preferences).set({ language: "fr" }).where(eq(s.preferences.userId, "alice"))).rejects.toThrow();
  });
});

describe("journey: timestamp fields round-trip (regression)", () => {
  it("accepts an update that sets learnedAt / lastReviewedAt as ISO strings", async () => {
    const lid = id();
    const [a] = await pushChanges(db, "alice", [{ entity: "learningItems", id: lid, modifiedAt: iso(), data: { kind: "tafseer", itemKey: "103:1-3", status: "learning", box: 0 } }]);
    expect(a.status).toBe("applied");
    const [b] = await pushChanges(db, "alice", [{ entity: "learningItems", id: lid, modifiedAt: iso(4000), data: { kind: "tafseer", itemKey: "103:1-3", status: "learned", box: 1, dueDate: "2027-03-02", learnedAt: iso(4000), lastReviewedAt: iso(4000) } }]);
    expect(b.status).toBe("applied");
    const [row] = await db.select().from(s.learningItems).where(eq(s.learningItems.id, lid));
    expect(row.status).toBe("learned");
    expect(row.learnedAt).toBeInstanceOf(Date);
  });
});
