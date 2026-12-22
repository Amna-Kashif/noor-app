import { beforeAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import * as s from "@/db/schema";
import { createTestDb, makeUser } from "./test-db";
import { exportUserData, pullChanges, pushChanges } from "./sync";

let db: Awaited<ReturnType<typeof createTestDb>>;
const id = () => crypto.randomUUID();
const iso = (ms = 0) => new Date(Date.now() + ms).toISOString();
const plan = (over: Record<string, unknown> = {}) => ({ occasionKey: "rajab-begins", hijriYear: 1448, saved: true, remind: true, checklist: [{ id: "a1", text: "Pray on time", done: false }], note: "Intend to improve", viewedAt: iso(), dismissedAt: null, ...over });

beforeAll(async () => {
  db = await createTestDb();
  await makeUser(db, "alice");
  await makeUser(db, "bob");
});

describe("occasion plans: server persistence", () => {
  it("stores viewed/dismissed state, reminder, checklist and reflection, and returns them on pull", async () => {
    const rid = id();
    const [r] = await pushChanges(db, "alice", [{ entity: "occasionPlans", id: rid, modifiedAt: iso(), data: plan({ dismissedAt: iso() }) }]);
    expect(r.status).toBe("applied");
    const [row] = await db.select().from(s.occasionPlans).where(eq(s.occasionPlans.id, rid));
    expect(row.remind).toBe(true);
    expect(row.saved).toBe(true);
    expect(row.viewedAt).toBeInstanceOf(Date);
    expect(row.dismissedAt).toBeInstanceOf(Date);
    expect(row.checklist).toEqual([{ id: "a1", text: "Pray on time", done: false }]);
    const pulled = await pullChanges(db, "alice", null);
    expect(pulled.changes.some((c) => c.entity === "occasionPlans" && c.row.id === rid)).toBe(true);
  });

  it("keeps one row per occasion and Hijri year, even when two devices create it offline", async () => {
    await pushChanges(db, "alice", [{ entity: "occasionPlans", id: id(), modifiedAt: iso(), data: plan({ occasionKey: "ashura" }) }]);
    const [second] = await pushChanges(db, "alice", [{ entity: "occasionPlans", id: id(), modifiedAt: iso(3000), data: plan({ occasionKey: "ashura", note: "from phone" }) }]);
    expect(["applied", "superseded"]).toContain(second.status);
    const rows = await db.select().from(s.occasionPlans).where(eq(s.occasionPlans.occasionKey, "ashura"));
    expect(rows.filter((x) => x.userId === "alice" && !x.deletedAt)).toHaveLength(1);
  });

  it("a different Hijri year is a separate row, so next year's occasion can show again", async () => {
    await pushChanges(db, "alice", [{ entity: "occasionPlans", id: id(), modifiedAt: iso(), data: plan({ occasionKey: "mawlid", hijriYear: 1448 }) }]);
    const [next] = await pushChanges(db, "alice", [{ entity: "occasionPlans", id: id(), modifiedAt: iso(), data: plan({ occasionKey: "mawlid", hijriYear: 1449 }) }]);
    expect(next.status).toBe("applied");
    const rows = await db.select().from(s.occasionPlans).where(eq(s.occasionPlans.occasionKey, "mawlid"));
    expect(rows).toHaveLength(2);
  });

  it("rejects invalid data: bad key, impossible year, oversized note, malformed checklist", async () => {
    const bad = await pushChanges(db, "alice", [
      { entity: "occasionPlans", id: id(), modifiedAt: iso(), data: plan({ occasionKey: "Has Spaces!" }) },
      { entity: "occasionPlans", id: id(), modifiedAt: iso(), data: plan({ hijriYear: 2026 }) },
      { entity: "occasionPlans", id: id(), modifiedAt: iso(), data: plan({ note: "x".repeat(5001) }) },
      { entity: "occasionPlans", id: id(), modifiedAt: iso(), data: plan({ checklist: [{ id: "", text: "x", done: false }] }) },
      { entity: "occasionPlans", id: id(), modifiedAt: iso(), data: plan({ checklist: Array.from({ length: 51 }, (_, i) => ({ id: `i${i}`, text: "x", done: false })) }) },
    ]);
    expect(bad.every((b) => b.status === "rejected")).toBe(true);
  });

  it("never lets one user read or overwrite another user's occasion plan", async () => {
    const rid = id();
    await pushChanges(db, "alice", [{ entity: "occasionPlans", id: rid, modifiedAt: iso(), data: plan({ occasionKey: "arafah", note: "private" }) }]);
    const [hijack] = await pushChanges(db, "bob", [{ entity: "occasionPlans", id: rid, modifiedAt: iso(5000), data: plan({ occasionKey: "arafah", note: "hijacked" }) }]);
    expect(hijack.status).toBe("rejected");
    const bobPull = await pullChanges(db, "bob", null);
    expect(bobPull.changes.filter((c) => c.entity === "occasionPlans")).toHaveLength(0);
    const bobExport = await exportUserData(db, "bob");
    expect(bobExport.occasionPlans).toHaveLength(0);
    const [row] = await db.select().from(s.occasionPlans).where(eq(s.occasionPlans.id, rid));
    expect(row.note).toBe("private");
  });

  it("a client cannot set ownership by sending userId", async () => {
    const rid = id();
    await pushChanges(db, "bob", [{ entity: "occasionPlans", id: rid, modifiedAt: iso(), data: { ...plan({ occasionKey: "eid-al-fitr" }), userId: "alice" } }]);
    const [row] = await db.select().from(s.occasionPlans).where(eq(s.occasionPlans.id, rid));
    expect(row.userId).toBe("bob");
  });

  it("stores calendar preferences with valid values only", async () => {
    await db.insert(s.preferences).values({ userId: "alice", calendarConvention: "civil", occasionPopups: false, occasionLeadDays: 7 });
    const [p] = await db.select().from(s.preferences).where(eq(s.preferences.userId, "alice"));
    expect(p).toMatchObject({ calendarConvention: "civil", occasionPopups: false, occasionLeadDays: 7 });
    await expect(db.insert(s.preferences).values({ userId: "bob", calendarConvention: "lunar-guess" })).rejects.toThrow();
  });
});
