import * as schema from "./schema";
import type { Db } from "@/server/sync";

/**
 * Production / preview: Neon PostgreSQL over HTTP (DATABASE_URL).
 * Local development without DATABASE_URL: a persistent embedded Postgres
 * (PGlite, stored in ./.data/pglite) running the SAME migrations, so the app
 * works offline on a laptop with zero setup. This fallback is disabled in production.
 */
type AppDb = Db & { $client?: unknown };
// Held on globalThis: Next bundles server components and route handlers as separate module
// graphs, and two embedded-Postgres instances over one data dir would diverge.
const g = globalThis as unknown as { __noorDb?: Promise<AppDb> };

export function getDb(): Promise<AppDb> {
  g.__noorDb ??= init();
  return g.__noorDb;
}

async function init(): Promise<AppDb> {
  const url = process.env.DATABASE_URL;
  if (url) {
    const { neon } = await import("@neondatabase/serverless");
    const { drizzle } = await import("drizzle-orm/neon-http");
    return drizzle(neon(url), { schema }) as unknown as AppDb;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("DATABASE_URL is required in production (Neon connection string).");
  }
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const { migrate } = await import("drizzle-orm/pglite/migrator");
  const path = await import("node:path");
  const fs = await import("node:fs");
  const dir = path.resolve(process.cwd(), ".data/pglite");
  fs.mkdirSync(path.dirname(dir), { recursive: true }); // PGlite won't create the parent folder
  const client = new PGlite(dir);
  const db = drizzle(client, { schema });
  await migrate(db, { migrationsFolder: path.resolve(process.cwd(), "drizzle") });
  return db as unknown as AppDb;
}
