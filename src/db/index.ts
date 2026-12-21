import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { PGlite } from "@electric-sql/pglite";
import { Pool } from "pg";
import { sql } from "drizzle-orm";
import { mkdirSync } from "node:fs";

type Db = NodePgDatabase<Record<string, never>>;

const databaseUrl = process.env.DATABASE_URL;

const globalForDb = globalThis as typeof globalThis & {
  __lugaPool?: Pool;
  __lugaPglite?: PGlite;
};

// With DATABASE_URL the store runs on a regular PostgreSQL server. Without it,
// PGlite (an embedded PostgreSQL compiled to WASM) keeps the whole app working
// zero-config, storing its data in a local folder.
function connect(): Db {
  if (databaseUrl) {
    const pool =
      globalForDb.__lugaPool ?? new Pool({ connectionString: databaseUrl });
    if (process.env.NODE_ENV !== "production")
      globalForDb.__lugaPool = pool;
    return drizzle(pool);
  }
  const dir = `${process.env.DATA_DIR || ".pgdata"}/store`;
  mkdirSync(dir, { recursive: true });
  const client = globalForDb.__lugaPglite ?? new PGlite(dir);
  if (process.env.NODE_ENV !== "production")
    globalForDb.__lugaPglite = client;
  // Same pg dialect underneath, so the query builder behaves identically.
  return drizzlePglite(client) as unknown as Db;
}

export const db = connect();

let schema: Promise<void> | undefined;

// Creates the settings table on first use, so a fresh database works out of
// the box. Rejected once, retried on the next call.
export function ready() {
  schema ??= db
    .execute(
      sql`CREATE TABLE IF NOT EXISTS store_settings (id integer PRIMARY KEY, content jsonb NOT NULL)`,
    )
    .then(
      () => undefined,
      (error: unknown) => {
        schema = undefined;
        throw error;
      },
    );
  return schema;
}
