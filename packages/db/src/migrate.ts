import { closeDb, ensureDb, runMigrationsOnDb } from "./client";

async function runMigrations(): Promise<void> {
  await runMigrationsOnDb();
  await closeDb();
  console.log("Migrations applied successfully.");
}

void runMigrations().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
