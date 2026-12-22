import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import path from "node:path";
import * as schema from "@/db/schema";

/** In-process Postgres running the REAL migration files — used by integration tests. */
export async function createTestDb() {
  const client = new PGlite();
  const db = drizzle(client, { schema });
  await migrate(db, { migrationsFolder: path.resolve(process.cwd(), "drizzle") });
  return db;
}

export async function makeUser(db: Awaited<ReturnType<typeof createTestDb>>, id: string, role = "user") {
  await db.insert(schema.user).values({ id, name: id, email: `${id}@test.dev`, role });
  return id;
}
