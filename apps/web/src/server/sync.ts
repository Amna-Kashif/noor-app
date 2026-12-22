import { and, eq, gte, asc, getTableColumns } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT, PgTable } from "drizzle-orm/pg-core";
import { SYNCED_TABLES, type SyncedEntity } from "@/db/schema";
import { ENTITY_SCHEMAS, NATURAL_KEYS, ChangeSchema, type Change } from "./sync-schemas";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Db = PgDatabase<PgQueryResultHKT, any>;

export type PushOutcome =
  | { id: string; entity: SyncedEntity; status: "applied"; row: Record<string, unknown> }
  | { id: string; entity: SyncedEntity; status: "superseded"; row: Record<string, unknown> } // server copy is newer — client must adopt it
  | { id: string; entity: SyncedEntity; status: "rejected"; reason: string };

/* eslint-disable @typescript-eslint/no-explicit-any */
const cols = (t: PgTable) => getTableColumns(t) as Record<string, any>;

async function findExisting(db: Db, userId: string, entity: SyncedEntity, change: Change, data: Record<string, any>) {
  const t = SYNCED_TABLES[entity] as PgTable;
  const c = cols(t);
  const [byId] = await db.select().from(t).where(eq(c.id, change.id)).limit(1);
  if (byId) return byId as Record<string, any>;
  const keys = NATURAL_KEYS[entity];
  if (keys && !change.deleted) {
    const conds = [eq(c.userId, userId), ...keys.map((k) => eq(c[k], data[k]))];
    const [byKey] = await db.select().from(t).where(and(...conds)).limit(1);
    if (byKey) return byKey as Record<string, any>;
  }
  return undefined;
}

/**
 * Applies a batch of client changes for ONE authenticated user.
 * - Validates every payload; unknown fields (incl. userId) are dropped.
 * - Cross-user id collisions are rejected as "forbidden" without leaking data.
 * - Conflicts resolve last-write-wins by `modifiedAt`; when the server copy is
 *   newer it is returned as `superseded` so the client adopts it (never silent loss).
 * - Deletes are tombstones so they propagate to other devices.
 */
export async function pushChanges(db: Db, userId: string, raw: unknown[], now = new Date()): Promise<PushOutcome[]> {
  const out: PushOutcome[] = [];
  for (const item of raw) {
    const parsed = ChangeSchema.safeParse(item);
    if (!parsed.success) {
      const r = item as any;
      out.push({ id: String(r?.id ?? ""), entity: r?.entity, status: "rejected", reason: parsed.error.issues[0]?.message ?? "invalid change" });
      continue;
    }
    const change = parsed.data;
    const entity = change.entity;
    const table = SYNCED_TABLES[entity] as PgTable;
    const c = cols(table);

    let data: Record<string, any> = {};
    if (!change.deleted) {
      const v = ENTITY_SCHEMAS[entity].safeParse(change.data);
      if (!v.success) {
        out.push({ id: change.id, entity, status: "rejected", reason: `${v.error.issues[0]?.path.join(".") || "data"}: ${v.error.issues[0]?.message}` });
        continue;
      }
      data = v.data as Record<string, any>;
      // timestamp columns want Date objects; clients send ISO strings (completedAt, learnedAt, lastReviewedAt …)
      for (const [k, val] of Object.entries(data)) {
        if (typeof val === "string" && (c as Record<string, { columnType?: string } | undefined>)[k]?.columnType === "PgTimestamp") data[k] = new Date(val);
      }
    }

    const existing = await findExisting(db, userId, entity, change, data);
    if (existing && existing.userId !== userId) {
      out.push({ id: change.id, entity, status: "rejected", reason: "forbidden" });
      continue;
    }
    // Clamp client clocks: a device set far in the future must not win every conflict forever.
    const skewLimit = now.getTime() + 5 * 60_000;
    const modifiedAt = new Date(Math.min(new Date(change.modifiedAt).getTime(), skewLimit));
    if (existing && existing.updatedAt > modifiedAt) {
      out.push({ id: change.id, entity, status: "superseded", row: existing });
      continue;
    }
    // A delete for a row that never existed is a no-op success.
    if (!existing && change.deleted) {
      out.push({ id: change.id, entity, status: "applied", row: { id: change.id, deletedAt: now } });
      continue;
    }

    try {
      let row: Record<string, any>;
      if (existing) {
        const patch = change.deleted ? { deletedAt: now, updatedAt: now } : { ...data, deletedAt: null, updatedAt: now };
        [row] = await db.update(table).set(patch).where(and(eq(c.id, existing.id), eq(c.userId, userId))).returning() as any[];
      } else {
        [row] = await db.insert(table).values({ ...data, id: change.id, userId, updatedAt: now, createdAt: now } as any).returning() as any[];
      }
      out.push({ id: row.id, entity, status: "applied", row });
    } catch (e: any) {
      out.push({ id: change.id, entity, status: "rejected", reason: e?.code === "23505" ? "duplicate" : "database error" });
    }
  }
  return out;
}

export interface PullResult { cursor: string; changes: { entity: SyncedEntity; row: Record<string, unknown> }[]; hasMore: boolean }

/**
 * Returns the caller's rows changed at/after `since` (inclusive — clients
 * dedupe by id, so same-millisecond writes are never missed).
 */
export async function pullChanges(db: Db, userId: string, since: string | null, limit = 500): Promise<PullResult> {
  const sinceDate = since ? new Date(since) : new Date(0);
  const changes: PullResult["changes"] = [];
  let hasMore = false;
  let max = sinceDate;
  let truncatedAt: Date | null = null; // earliest "last row" among truncated entities
  for (const entity of Object.keys(SYNCED_TABLES) as SyncedEntity[]) {
    const t = SYNCED_TABLES[entity] as PgTable;
    const c = cols(t);
    const rows = await db.select().from(t).where(and(eq(c.userId, userId), gte(c.updatedAt, sinceDate))).orderBy(asc(c.updatedAt)).limit(limit + 1) as any[];
    if (rows.length > limit) {
      hasMore = true; rows.pop();
      const last: Date = rows[rows.length - 1].updatedAt;
      if (!truncatedAt || last < truncatedAt) truncatedAt = last;
    }
    for (const r of rows) { changes.push({ entity, row: r }); if (r.updatedAt > max) max = r.updatedAt; }
  }
  // If any entity was cut off, resume from its last row so nothing is skipped (re-sent rows are idempotent).
  return { cursor: (hasMore && truncatedAt ? truncatedAt : max).toISOString(), changes, hasMore };
}

/** Everything the user owns, for GDPR-style export. */
export async function exportUserData(db: Db, userId: string) {
  const out: Record<string, unknown[]> = {};
  for (const entity of Object.keys(SYNCED_TABLES) as SyncedEntity[]) {
    const t = SYNCED_TABLES[entity] as PgTable;
    const c = cols(t);
    out[entity] = await db.select().from(t).where(and(eq(c.userId, userId))) as any[];
  }
  return out;
}
