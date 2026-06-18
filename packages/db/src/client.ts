import { sql } from "drizzle-orm";
import { PGlite } from "@electric-sql/pglite";
import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import postgres from "postgres";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as schema from "./schema";

type DbInstance = PostgresJsDatabase<typeof schema>;

let client: ReturnType<typeof postgres> | null = null;
let pglite: PGlite | null = null;
let db: DbInstance | null = null;
let initPromise: Promise<DbInstance> | null = null;

export function getDatabaseUrl(): string {
  return process.env.DATABASE_URL ?? "postgres://sift:sift@localhost:5432/sift";
}

function isBunRuntime(): boolean {
  return typeof process !== "undefined" && "bun" in (process.versions ?? {});
}

function canUsePglite(): boolean {
  if (isBunRuntime()) return true;
  // Vitest workers run in Node even when invoked via `bun run test`
  if (process.env.VITEST) return true;
  return false;
}

function isPgliteUrl(url: string): boolean {
  return url.startsWith("pglite:");
}

async function applySqlMigrations(sqlExec: (query: string) => Promise<unknown>): Promise<void> {
  const dir = dirname(fileURLToPath(import.meta.url));
  const migrationPath = join(dir, "../drizzle/0000_init.sql");
  const sql = readFileSync(migrationPath, "utf8");
  await sqlExec(sql);
}

async function initDbInternal(): Promise<DbInstance> {
  const url = getDatabaseUrl();

  if (isPgliteUrl(url)) {
    if (!canUsePglite()) {
      throw new Error("PGlite is only supported in Bun scripts and tests");
    }
    pglite = new PGlite();
    const instance = drizzlePglite(pglite, { schema }) as unknown as DbInstance;
    await applySqlMigrations((query) => pglite!.exec(query));
    db = instance;
    return instance;
  }

  client = postgres(url, { max: 10 });
  db = drizzle(client, { schema });
  return db;
}

export async function ensureDb(): Promise<DbInstance> {
  if (db) return db;
  if (!initPromise) initPromise = initDbInternal();
  return initPromise;
}

export function getDb(): DbInstance {
  if (!db) {
    throw new Error("Database not initialized. Call ensureDb() first.");
  }
  return db;
}

export async function closeDb(): Promise<void> {
  if (client) {
    await client.end();
    client = null;
  }
  if (pglite) {
    await pglite.close();
    pglite = null;
  }
  db = null;
  initPromise = null;
}

export async function checkDbConnection(): Promise<boolean> {
  try {
    const instance = await ensureDb();
    await instance.execute(sql`SELECT 1`);
    return true;
  } catch {
    return false;
  }
}

export async function runMigrationsOnDb(): Promise<void> {
  const url = getDatabaseUrl();
  if (isPgliteUrl(url)) {
    await ensureDb();
    return;
  }

  const sql = postgres(url, { max: 1 });
  const migrationPath = join(dirname(fileURLToPath(import.meta.url)), "../drizzle/0000_init.sql");
  const migrationSql = readFileSync(migrationPath, "utf8");
  await sql.unsafe(migrationSql);
  await sql.end();
}
