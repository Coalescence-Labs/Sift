import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { closeDb, DbListingsRepository, FavoritesRepository, PostgresMastraStore } from "@sift/db";
import type { Listing } from "@sift/core";

process.env.DATABASE_URL = "pglite://memory";

const sampleListing: Listing = {
  id: "db-test-1",
  source: "test",
  title: "DB Test Listing",
  neighborhood: "Mission",
  price: 2800,
  bedrooms: 2,
  bathrooms: 1,
  sqft: 850,
  laundryOption: "in_unit",
  flooringType: "hardwood",
  lightingLevel: "high",
  imageUrls: ["/placeholders/mission-loft.svg"],
  listedAt: "2026-04-01T12:00:00Z",
  url: "https://example.com/db-test-1",
  score: 0.6,
  latitude: 37.75,
  longitude: -122.42,
};

describe("DbListingsRepository", () => {
  const repo = new DbListingsRepository();

  beforeAll(async () => {
    await repo.upsertMany([sampleListing]);
  });

  afterAll(async () => {
    await closeDb();
  });

  it("finds listing by id", async () => {
    const found = await repo.findById("db-test-1");
    expect(found?.title).toBe("DB Test Listing");
  });

  it("searches with filters", async () => {
    const results = await repo.search({ minBeds: 2, neighborhoods: ["Mission"] });
    expect(results.some((l) => l.id === "db-test-1")).toBe(true);
  });

  it("searches by text query", async () => {
    const results = await repo.search({ q: "DB Test" });
    expect(results.length).toBeGreaterThan(0);
  });
});

describe("PostgresMastraStore", () => {
  const store = new PostgresMastraStore();

  it("upserts and retrieves memory", async () => {
    await store.upsert({
      userId: "mem-user",
      preferredNeighborhoods: ["Mission"],
      preferredFlooring: ["hardwood"],
      maxBudgetHint: 4000,
      updatedAt: new Date().toISOString(),
    });
    const memory = await store.get("mem-user");
    expect(memory?.preferredNeighborhoods).toContain("Mission");
  });
});

describe("FavoritesRepository", () => {
  const favorites = new FavoritesRepository();
  const repo = new DbListingsRepository();

  beforeAll(async () => {
    await repo.upsertMany([sampleListing]);
  });

  it("adds and lists favorites", async () => {
    await favorites.add("fav-user", "db-test-1");
    const ids = await favorites.list("fav-user");
    expect(ids).toContain("db-test-1");
  });
});
