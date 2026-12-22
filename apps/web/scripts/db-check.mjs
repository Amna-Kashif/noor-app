// Read-only look at the database in DATABASE_URL. Never prints the connection string.
import { neon } from "@neondatabase/serverless";
const url = process.env.DATABASE_URL;
if (!url) { console.error("DATABASE_URL is not set"); process.exit(1); }
const sql = neon(url);
const host = new URL(url).hostname;
console.log("host:", host.replace(/^[^.]+/, "<endpoint>"), "| pooled:", /-pooler\./.test(host));
const [v] = await sql`select version() as v, current_database() as db, current_user as usr`;
console.log("connected:", v.v.split(" ").slice(0, 2).join(" "), "| db:", v.db, "| user:", v.usr);
const tables = await sql`select table_name from information_schema.tables where table_schema = 'public' order by 1`;
console.log("public tables:", tables.length, tables.map((t) => t.table_name).join(", ") || "(none)");
const mig = await sql`select to_regclass('drizzle.__drizzle_migrations') as t`;
if (mig[0].t) { const r = await sql`select count(*)::int as n from drizzle.__drizzle_migrations`; console.log("applied migrations:", r[0].n); } else console.log("applied migrations: none (drizzle schema absent)");
