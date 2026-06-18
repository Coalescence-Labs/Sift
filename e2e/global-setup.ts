export default async function globalSetup(): Promise<void> {
  process.env.DATABASE_URL = process.env.DATABASE_URL ?? "postgres://sift:sift@localhost:5432/sift";
  const { ensureDb, closeDb } = await import("@sift/db");
  const { sfMockListings } = await import("@sift/data");
  const { DbListingsRepository } = await import("@sift/db");

  await ensureDb();
  const repo = new DbListingsRepository();
  const count = await repo.count();
  if (count === 0) {
    await repo.upsertMany(sfMockListings);
  }
  await closeDb();
}
