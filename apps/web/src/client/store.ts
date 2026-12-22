"use client";
import { useSyncExternalStore } from "react";
import type { SyncedEntity } from "@/db/schema";

/**
 * Local-first store. Reads/writes hit localStorage instantly (works offline);
 * every write is also queued in an OUTBOX that is pushed to /api/sync when the
 * network is available. Nothing is dropped silently: rejected changes are kept
 * in `rejected` and surfaced in the UI; superseded edits adopt the server copy.
 */
export type Row = { id: string; updatedAt?: string; deletedAt?: string | null; [k: string]: unknown };
interface Pending { entity: SyncedEntity; id: string; deleted: boolean; modifiedAt: string; data: Record<string, unknown> }
interface State {
  rows: Partial<Record<SyncedEntity, Record<string, Row>>>;
  outbox: Pending[];
  rejected: { entity: string; id: string; reason: string; at: string }[];
  cursor: string | null;
  lastSyncedAt: string | null;
}
export type SyncStatus = "idle" | "syncing" | "offline" | "error";
interface Snapshot { state: State; status: SyncStatus; pending: number; version: number }

const empty = (): State => ({ rows: {}, outbox: [], rejected: [], cursor: null, lastSyncedAt: null });
const SERVER_ONLY = new Set(["userId", "createdAt", "updatedAt", "deletedAt", "id"]);

let key = "";
let state: State = empty();
let status: SyncStatus = "idle";
let version = 0;
let snapshot: Snapshot = { state, status, pending: 0, version };
const listeners = new Set<() => void>();
let syncing: Promise<void> | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;

function emit() {
  version++;
  snapshot = { state, status, pending: state.outbox.length, version };
  listeners.forEach((l) => l());
}
function persist() {
  try { localStorage.setItem(key, JSON.stringify(state)); }
  catch { /* quota: data stays in memory + outbox is retried; surfaced via status */ status = "error"; }
}

/** Call once with the signed-in user's id. Switching users loads that user's own local data. */
export function initStore(userId: string) {
  const k = `noor:v1:${userId}`;
  if (k === key) return;
  key = k;
  try { state = { ...empty(), ...JSON.parse(localStorage.getItem(k) ?? "{}") }; } catch { state = empty(); }
  status = typeof navigator !== "undefined" && !navigator.onLine ? "offline" : "idle";
  emit();
  if (typeof window !== "undefined") {
    window.addEventListener("online", () => { status = "idle"; emit(); void syncNow(); });
    window.addEventListener("offline", () => { status = "offline"; emit(); });
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") void syncNow(); });
    setInterval(() => void syncNow(), 30_000);
  }
  void syncNow();
}

/** Remove this device's copy (used on sign-out so the next user never sees it). */
export function clearLocal() {
  if (key) localStorage.removeItem(key);
  key = ""; state = empty(); emit();
}

const live = (r?: Record<string, Row>) => Object.values(r ?? {}).filter((x) => !x.deletedAt);

export function rowsOf(entity: SyncedEntity): Row[] { return live(state.rows[entity]); }

export function upsert(entity: SyncedEntity, data: Record<string, unknown>, id?: string): Row {
  const rid = id ?? crypto.randomUUID();
  const now = new Date().toISOString();
  const prev = state.rows[entity]?.[rid];
  const clean: Record<string, unknown> = {};
  for (const [k, v] of Object.entries({ ...(prev ?? {}), ...data })) if (!SERVER_ONLY.has(k)) clean[k] = v;
  const row: Row = { ...(prev ?? {}), ...data, id: rid, deletedAt: null, updatedAt: prev?.updatedAt ?? now };
  state = {
    ...state,
    rows: { ...state.rows, [entity]: { ...(state.rows[entity] ?? {}), [rid]: row } },
    outbox: [...state.outbox.filter((p) => !(p.entity === entity && p.id === rid)), { entity, id: rid, deleted: false, modifiedAt: now, data: clean }],
  };
  persist(); emit(); scheduleSync();
  return row;
}

export function remove(entity: SyncedEntity, id: string) {
  const prev = state.rows[entity]?.[id];
  if (!prev) return;
  const now = new Date().toISOString();
  state = {
    ...state,
    rows: { ...state.rows, [entity]: { ...state.rows[entity], [id]: { ...prev, deletedAt: now } } },
    outbox: [...state.outbox.filter((p) => !(p.entity === entity && p.id === id)), { entity, id, deleted: true, modifiedAt: now, data: {} }],
  };
  persist(); emit(); scheduleSync();
}

function scheduleSync() {
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => void syncNow(), 800);
}

export function dismissRejected() { state = { ...state, rejected: [] }; persist(); emit(); }

/** Guest mode: data lives only on this device, so there is nothing to sync. */
export const isGuestKey = () => key.endsWith(":guest");

export function syncNow(): Promise<void> {
  if (!key || isGuestKey()) return Promise.resolve();
  if (typeof navigator !== "undefined" && !navigator.onLine) { status = "offline"; emit(); return Promise.resolve(); }
  syncing ??= run().finally(() => { syncing = null; });
  return syncing;
}

async function run() {
  status = "syncing"; emit();
  try {
    // 1) push outbox in batches
    while (state.outbox.length) {
      const batch = state.outbox.slice(0, 100);
      const res = await fetch("/api/sync", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ changes: batch }) });
      if (res.status === 401) { status = "error"; emit(); return; }
      if (!res.ok) throw new Error(`push ${res.status}`);
      const { results } = (await res.json()) as { results: { id: string; entity: SyncedEntity; status: string; row?: Row; reason?: string }[] };
      const rows = { ...state.rows };
      const rejected = [...state.rejected];
      batch.forEach((p, i) => {
        const r = results[i];
        const table = { ...(rows[p.entity] ?? {}) };
        if (r?.status === "applied" || r?.status === "superseded") {
          if (r.row?.id && r.row.id !== p.id) delete table[p.id]; // natural-key merge: adopt canonical id
          if (r.row && "userId" in r.row) table[r.row.id] = r.row;
          else if (p.deleted) table[p.id] = { ...(table[p.id] ?? { id: p.id }), deletedAt: p.modifiedAt };
        } else {
          rejected.push({ entity: p.entity, id: p.id, reason: r?.reason ?? "rejected", at: new Date().toISOString() });
        }
        rows[p.entity] = table;
      });
      state = { ...state, rows, rejected, outbox: state.outbox.filter((o) => !batch.includes(o)) };
      persist();
    }
    // 2) pull
    let more = true;
    while (more) {
      const res = await fetch(`/api/sync${state.cursor ? `?since=${encodeURIComponent(state.cursor)}` : ""}`);
      if (res.status === 401) { status = "error"; emit(); return; }
      if (!res.ok) throw new Error(`pull ${res.status}`);
      const pulled = (await res.json()) as { cursor: string; changes: { entity: SyncedEntity; row: Row }[]; hasMore: boolean };
      const rows = { ...state.rows };
      for (const { entity, row } of pulled.changes) {
        if (state.outbox.some((p) => p.entity === entity && p.id === row.id)) continue; // local edit pending: keep it
        rows[entity] = { ...(rows[entity] ?? {}), [row.id]: row };
      }
      more = pulled.hasMore && pulled.cursor !== state.cursor;
      state = { ...state, rows, cursor: pulled.cursor, lastSyncedAt: new Date().toISOString() };
      persist();
    }
    status = "idle";
  } catch {
    status = typeof navigator !== "undefined" && !navigator.onLine ? "offline" : "error";
  }
  emit();
}

const subscribe = (l: () => void) => { listeners.add(l); return () => void listeners.delete(l); };
const getSnap = () => snapshot;
const SERVER_SNAPSHOT: Snapshot = { state: empty(), status: "idle", pending: 0, version: 0 }; // must be referentially stable
const getServerSnap = (): Snapshot => SERVER_SNAPSHOT;

export function useStore() { return useSyncExternalStore(subscribe, getSnap, getServerSnap); }

/** Live (non-deleted) rows of an entity, re-rendering on change. */
export function useRows<T extends Row = Row>(entity: SyncedEntity): T[] {
  const s = useStore();
  return live(s.state.rows[entity]) as T[];
}
