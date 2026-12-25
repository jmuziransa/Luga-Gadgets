import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { PGlite } from "@electric-sql/pglite";
import { Pool } from "pg";
import { sql } from "drizzle-orm";
import { mkdirSync, renameSync } from "node:fs";

type Db = NodePgDatabase<Record<string, never>>;

const databaseUrl = process.env.DATABASE_URL;

const globalForDb = globalThis as typeof globalThis & {
  __lugaPool?: Pool;
  __lugaPglite?: PGlite;
  __lugaSignalsWired?: boolean;
};

// With DATABASE_URL the store runs on a regular PostgreSQL server. Without it,
// PGlite (an embedded PostgreSQL compiled to WASM) keeps the whole app working
// zero-config, storing its data in a local folder.
async function open(): Promise<Db> {
  if (databaseUrl) {
    const pool =
      globalForDb.__lugaPool ?? new Pool({ connectionString: databaseUrl });
    if (process.env.NODE_ENV !== "production")
      globalForDb.__lugaPool = pool;
    return bootstrap(drizzle(pool));
  }
  const dir = `${process.env.DATA_DIR || ".pgdata"}/store`;
  mkdirSync(dir, { recursive: true });
  let client = globalForDb.__lugaPglite ?? new PGlite(dir);
  try {
    await client.query("select 1");
  } catch (error) {
    // A hard-killed process can leave the embedded database without a valid
    // checkpoint. It cannot be replayed, so start over with a clean database
    // instead of staying broken; the site falls back to the built-in catalog
    // and the admin can republish.
    const backup = `${dir}.corrupt-${Date.now()}`;
    console.error(
      "Embedded database failed to start, restarting it fresh:",
      backup,
      error,
    );
    try {
      renameSync(dir, backup);
    } catch {
      // Nothing more we can do; let the caller handle the failure.
      throw error;
    }
    client = new PGlite(dir);
    await client.query("select 1");
  }
  globalForDb.__lugaPglite = client;
  // A hard kill before the first clean close leaves the embedded database
  // without a valid checkpoint, so stop it cleanly on SIGINT/SIGTERM.
  if (!globalForDb.__lugaSignalsWired) {
    globalForDb.__lugaSignalsWired = true;
    process.once("SIGINT", closePglite);
    process.once("SIGTERM", closePglite);
  }
  return bootstrap(drizzlePglite(client) as unknown as Db);
}

function closePglite() {
  const client = globalForDb.__lugaPglite;
  if (!client) process.exit(0);
  client
    .close()
    .catch(() => {})
    .finally(() => process.exit(0));
}

// Creates the tables on first use, so a fresh database works out of the box
// without a separate migration step.
function bootstrap(db: Db) {
  return db
    .execute(
      sql`CREATE TABLE IF NOT EXISTS store_settings (id integer PRIMARY KEY, content jsonb NOT NULL)`,
    )
    .then(() =>
      db.execute(
        sql`CREATE TABLE IF NOT EXISTS enquiries (id serial PRIMARY KEY, name text NOT NULL, contact text NOT NULL, message text NOT NULL, status text NOT NULL DEFAULT 'new', created_at timestamptz NOT NULL DEFAULT now())`,
      ),
    )
    .then(() =>
      db.execute(
        sql`CREATE TABLE IF NOT EXISTS leads (id serial PRIMARY KEY, kind text NOT NULL, items text NOT NULL, total text NOT NULL, status text NOT NULL DEFAULT 'new', created_at timestamptz NOT NULL DEFAULT now())`,
      ),
    )
    .then(() =>
      db.execute(
        sql`CREATE TABLE IF NOT EXISTS staff (id serial PRIMARY KEY, name text NOT NULL, role text NOT NULL, phone text NOT NULL DEFAULT '', email text NOT NULL DEFAULT '', active boolean NOT NULL DEFAULT true, created_at timestamptz NOT NULL DEFAULT now())`,
      ),
    )
    .then(() =>
      db.execute(
        sql`CREATE TABLE IF NOT EXISTS activity_log (id serial PRIMARY KEY, type text NOT NULL, detail text NOT NULL, created_at timestamptz NOT NULL DEFAULT now())`,
      ),
    )
    .then(() =>
      db.execute(
        sql`CREATE TABLE IF NOT EXISTS admin_auth (id integer PRIMARY KEY, pw_hash text NOT NULL)`,
      ),
    )
    .then(() =>
      db.execute(
        sql`CREATE TABLE IF NOT EXISTS stats (day date NOT NULL DEFAULT CURRENT_DATE, key text NOT NULL, n integer NOT NULL DEFAULT 1, PRIMARY KEY (day, key))`,
      ),
    )
    .then(() => db);
}

let state: { db: Db } | undefined;
let opening: Promise<void> | undefined;

// Boots the database on first use; every query goes through this, so both the
// connection details and a possible recovery are settled before use.
export async function getDb() {
  opening ??= open()
    .then((db) => {
      state = { db };
    })
    .catch((error: unknown) => {
      opening = undefined;
      throw error;
    });
  await opening;
  return state!.db;
}
