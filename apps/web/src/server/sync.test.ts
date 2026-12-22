import { describe, it, expect, beforeAll } from "vitest";
import { eq } from "drizzle-orm";
import { createTestDb, makeUser } from "./test-db";
import { pushChanges, pullChanges, exportUserData } from "./sync";
import * as s from "@/db/schema";

let db: Awaited<ReturnType<typeof createTestDb>>;
const id = () => crypto.randomUUID();
/** A client timestamp relative to real "now" (negative = edited earlier, e.g. while offline). */
const iso = (ms = 0) => new Date(Date.now() + ms).toISOString();

beforeAll(async () => {
  db = await createTestDb();
  await makeUser(db, "alice");
  await makeUser(db, "bob");
});

describe("sync: workflows", () => {
  it("creates and completes a planner task (workflow 4)", async () => {
    const tid = id();
    const [a] = await pushChanges(db, "alice", [
      { entity: "plannerTasks", id: tid, modifiedAt: iso(), data: { day: "2027-02-10", title: "Read 1 juz" } },
    ]);
    expect(a.status).toBe("applied");
    const [b] = await pushChanges(db, "alice", [
      { entity: "plannerTasks", id: tid, modifiedAt: iso(1000), data: { day: "2027-02-10", title: "Read 1 juz", done: true } },
    ]);
    expect(b.status).toBe("applied");
    const [row] = await db.select().from(s.plannerTasks).where(eq(s.plannerTasks.id, tid));
    expect(row.done).toBe(true);
  });

  it("tracks a fast (workflow 5) and a bookmark (workflow 6)", async () => {
    const r = await pushChanges(db, "alice", [
      { entity: "fastingLogs", id: id(), modifiedAt: iso(), data: { day: "2027-02-11", status: "fasted", suhoor: true, iftar: true } },
      { entity: "quranBookmarks", id: id(), modifiedAt: iso(), data: { surah: 2, ayah: 255 } },
      { entity: "dhikrSessions", id: id(), modifiedAt: iso(), data: { day: "2027-02-11", phrase: "SubhanAllah", count: 33, target: 33 } },
    ]);
    expect(r.map((x) => x.status)).toEqual(["applied", "applied", "applied"]);
  });

  it("saves a zakat calculation (workflow 8)", async () => {
    const [r] = await pushChanges(db, "alice", [
      { entity: "zakatCalculations", id: id(), modifiedAt: iso(), data: { label: "2027", currency: "PKR", inputs: { cash: 1 }, assumptions: { nisabBasis: "silver" }, result: { zakatDue: 0 } } },
    ]);
    expect(r.status).toBe("applied");
  });
});

describe("namaz tracker", () => {
  it("logs tahajjud and other nafl prayers, and re-logging after untick revives the same logical row", async () => {
    const a = id();
    const [r1] = await pushChanges(db, "alice", [{ entity: "prayerLogs", id: a, modifiedAt: iso(), data: { day: "2027-02-15", prayer: "tahajjud", status: "on_time" } }]);
    expect(r1.status).toBe("applied");
    await pushChanges(db, "alice", [{ entity: "prayerLogs", id: a, deleted: true, modifiedAt: iso(1000) }]);
    const [r3] = await pushChanges(db, "alice", [{ entity: "prayerLogs", id: id(), modifiedAt: iso(2000), data: { day: "2027-02-15", prayer: "tahajjud", status: "on_time" } }]);
    expect(r3.status).toBe("applied");
    const rows = await db.select().from(s.prayerLogs).where(eq(s.prayerLogs.day, "2027-02-15"));
    const mine = rows.filter((x) => x.userId === "alice" && x.prayer === "tahajjud");
    expect(mine).toHaveLength(1);
    expect(mine[0].deletedAt).toBeNull();
  });
  it("rejects a made-up prayer name", async () => {
    const [r] = await pushChanges(db, "alice", [{ entity: "prayerLogs", id: id(), modifiedAt: iso(), data: { day: "2027-02-15", prayer: "sunset" } }]);
    expect(r.status).toBe("rejected");
  });
});

describe("sync: validation & security", () => {
  it("rejects invalid payloads with a reason", async () => {
    const r = await pushChanges(db, "alice", [
      { entity: "quranBookmarks", id: id(), modifiedAt: iso(), data: { surah: 200, ayah: 1 } },
      { entity: "plannerTasks", id: id(), modifiedAt: iso(), data: { day: "not-a-date", title: "x" } },
      { entity: "notATable", id: id(), modifiedAt: iso(), data: {} },
      { entity: "khatamPlans", id: id(), modifiedAt: iso(), data: { name: "x", startDate: "2027-03-01", targetDate: "2027-02-01" } },
    ]);
    expect(r.every((x) => x.status === "rejected")).toBe(true);
  });

  it("a client can never set user_id: injected owner is ignored", async () => {
    const tid = id();
    await pushChanges(db, "alice", [
      { entity: "plannerTasks", id: tid, modifiedAt: iso(), data: { day: "2027-02-10", title: "mine", userId: "bob" } },
    ]);
    const [row] = await db.select().from(s.plannerTasks).where(eq(s.plannerTasks.id, tid));
    expect(row.userId).toBe("alice");
  });

  it("user B cannot overwrite or delete user A's row by reusing its id", async () => {
    const tid = id();
    await pushChanges(db, "alice", [{ entity: "plannerTasks", id: tid, modifiedAt: iso(), data: { day: "2027-02-10", title: "private" } }]);
    const [w] = await pushChanges(db, "bob", [{ entity: "plannerTasks", id: tid, modifiedAt: iso(5000), data: { day: "2027-02-10", title: "hijack" } }]);
    const [d] = await pushChanges(db, "bob", [{ entity: "plannerTasks", id: tid, deleted: true, modifiedAt: iso(6000), data: {} }]);
    expect(w).toMatchObject({ status: "rejected", reason: "forbidden" });
    expect(d).toMatchObject({ status: "rejected", reason: "forbidden" });
    const [row] = await db.select().from(s.plannerTasks).where(eq(s.plannerTasks.id, tid));
    expect(row.title).toBe("private");
    expect(row.deletedAt).toBeNull();
  });

  it("pull returns only the caller's rows", async () => {
    const bobs = await pullChanges(db, "bob", null);
    expect(bobs.changes.every((c) => c.row.userId === "bob")).toBe(true);
    const alices = await pullChanges(db, "alice", null);
    expect(alices.changes.length).toBeGreaterThan(3);
    expect(alices.changes.every((c) => c.row.userId === "alice")).toBe(true);
  });
});

describe("sync: conflicts & offline", () => {
  it("last-write-wins: a stale offline edit is superseded and the server copy is returned", async () => {
    const tid = id();
    // Device A (online) writes now
    await pushChanges(db, "alice", [{ entity: "plannerTasks", id: tid, modifiedAt: iso(), data: { day: "2027-02-12", title: "from web" } }]);
    // Device B edited offline 10 minutes ago, syncs only now
    const [r] = await pushChanges(db, "alice", [{ entity: "plannerTasks", id: tid, modifiedAt: iso(-600_000), data: { day: "2027-02-12", title: "from phone (older)" } }]);
    expect(r.status).toBe("superseded");
    expect((r as unknown as { row: { title: string } }).row.title).toBe("from web");
  });

  it("a device with its clock set a year ahead cannot permanently win conflicts", async () => {
    const tid = id();
    await pushChanges(db, "alice", [{ entity: "plannerTasks", id: tid, modifiedAt: iso(365 * 86_400_000), data: { day: "2027-02-12", title: "bad clock" } }]);
    const [r] = await pushChanges(db, "alice", [{ entity: "plannerTasks", id: tid, modifiedAt: iso(60_000), data: { day: "2027-02-12", title: "good clock, later" } }]);
    expect(r.status).toBe("applied");
  });

  it("same fast logged offline on two devices collapses to one row via natural key", async () => {
    const a = id(), b = id();
    await pushChanges(db, "alice", [{ entity: "fastingLogs", id: a, modifiedAt: iso(0), data: { day: "2027-02-20", status: "fasted" } }]);
    const [r] = await pushChanges(db, "alice", [{ entity: "fastingLogs", id: b, modifiedAt: iso(5000), data: { day: "2027-02-20", status: "not_fasted" } }]);
    expect(r.status).toBe("applied");
    const rows = await db.select().from(s.fastingLogs).where(eq(s.fastingLogs.day, "2027-02-20"));
    expect(rows.filter((x) => x.userId === "alice")).toHaveLength(1);
    expect(rows.find((x) => x.userId === "alice")!.status).toBe("not_fasted");
  });

  it("deletes propagate as tombstones through pull", async () => {
    const tid = id();
    await pushChanges(db, "alice", [{ entity: "plannerTasks", id: tid, modifiedAt: iso(0), data: { day: "2027-02-13", title: "temp" } }]);
    const cursor = (await pullChanges(db, "alice", null)).cursor;
    await new Promise((r) => setTimeout(r, 5));
    await pushChanges(db, "alice", [{ entity: "plannerTasks", id: tid, deleted: true, modifiedAt: iso(9000) }]);
    const pulled = await pullChanges(db, "alice", cursor);
    const row = pulled.changes.find((c) => c.row.id === tid)!.row;
    expect(row.deletedAt).not.toBeNull();
  });

  it("push is idempotent: replaying the same batch (retry after network drop) is safe", async () => {
    const tid = id();
    const change = { entity: "dhikrSessions", id: tid, modifiedAt: iso(0), data: { day: "2027-02-14", phrase: "Astaghfirullah", count: 100 } };
    await pushChanges(db, "alice", [change]);
    const [again] = await pushChanges(db, "alice", [change]);
    expect(again.status).toBe("applied");
    const rows = await db.select().from(s.dhikrSessions).where(eq(s.dhikrSessions.id, tid));
    expect(rows).toHaveLength(1);
  });

  it("incremental pull with cursor returns only newer changes", async () => {
    const first = await pullChanges(db, "alice", null);
    await new Promise((r) => setTimeout(r, 5));
    const tid = id();
    await pushChanges(db, "alice", [{ entity: "worshipGoals", id: tid, modifiedAt: iso(0), data: { kind: "quran_pages", title: "20 pages", target: 20 } }]);
    const next = await pullChanges(db, "alice", first.cursor);
    expect(next.changes.some((c) => c.row.id === tid)).toBe(true);
    expect(next.changes.length).toBeLessThan(first.changes.length);
  });
});

describe("data export & account deletion", () => {
  it("export contains only the user's data; deleting the user cascades everything", async () => {
    await makeUser(db, "carol");
    await pushChanges(db, "carol", [{ entity: "plannerTasks", id: id(), modifiedAt: iso(), data: { day: "2027-02-10", title: "c" } }]);
    const exp = await exportUserData(db, "carol");
    expect((exp.plannerTasks as { userId: string }[]).every((r) => r.userId === "carol")).toBe(true);
    await db.delete(s.user).where(eq(s.user.id, "carol"));
    const after = await exportUserData(db, "carol");
    expect(Object.values(after).every((rows) => rows.length === 0)).toBe(true);
  });
});

describe("database constraints", () => {
  it("DB itself rejects out-of-range data even if app validation were bypassed", async () => {
    await expect(db.insert(s.quranBookmarks).values({ id: id(), userId: "alice", surah: 115, ayah: 1 })).rejects.toThrow();
    await expect(db.insert(s.contentItems).values({ kind: "hadith", title: "t", body: "b", reference: "" })).rejects.toThrow();
  });
});
