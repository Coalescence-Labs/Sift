import { afterAll, beforeAll } from "vitest";
import { closeDb, getDatabaseUrl, runMigrationsOnDb } from "@sift/db";

beforeAll(async () => {
  if (!process.env.DATABASE_URL) {
    process.env.DATABASE_URL = "pglite://memory";
  }
  // Postgres migrations are idempotent; PGlite applies migrations on first ensureDb()
  if (!getDatabaseUrl().startsWith("pglite:")) {
    await runMigrationsOnDb();
  }
});

afterAll(async () => {
  await closeDb();
});
