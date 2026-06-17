import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  closeDb,
  DbListingsRepository,
  FavoritesRepository,
  SavedSearchesRepository,
} from "@sift/db";
import type { Listing } from "@sift/core";

process.env.DATABASE_URL = "pglite://memory";

const listing: Listing = {
  id: "saved-test-1",
  source: "test",
  title: "Saved Search Test",
  neighborhood: "Castro",
  price: 3200,
  bedrooms: 2,
  bathrooms: 1,
  imageUrls: [],
  listedAt: "2026-04-01T12:00:00Z",
  url: "https://example.com/saved-test-1",
  score: 0.5,
};

describe("SavedSearchesRepository", () => {
  const repo = new SavedSearchesRepository();
  const listings = new DbListingsRepository();

  beforeAll(async () => {
    await listings.upsertMany([listing]);
  });

  afterAll(async () => {
    await closeDb();
  });

  it("creates, lists, and removes saved searches", async () => {
    const created = await repo.create("user-a", "My Mission search", { q: "Mission" });
    expect(created.name).toBe("My Mission search");

    const listed = await repo.list("user-a");
    expect(listed.some((s) => s.id === created.id)).toBe(true);

    const removed = await repo.remove("user-a", created.id);
    expect(removed).toBe(true);
  });
});

describe("FavoritesRepository extended", () => {
  const favorites = new FavoritesRepository();
  const listings = new DbListingsRepository();

  beforeAll(async () => {
    await listings.upsertMany([listing]);
  });

  it("removes favorites", async () => {
    await favorites.add("user-b", "saved-test-1");
    expect(await favorites.has("user-b", "saved-test-1")).toBe(true);
    await favorites.remove("user-b", "saved-test-1");
    expect(await favorites.has("user-b", "saved-test-1")).toBe(false);
  });
});
