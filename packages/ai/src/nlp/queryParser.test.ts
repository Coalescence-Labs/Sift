import { describe, expect, it } from "vitest";
import { parseQuery, mergeQueryFilters, rankWithMemory } from "../index";
import { learnFromSearch, learnFromListingInteraction } from "../memory/memoryLearner";
import type { Listing } from "@sift/core";

describe("parseQuery", () => {
  it("extracts beds, baths, and max price", () => {
    const parsed = parseQuery("bright 2 bed in Mission under 4500 with hardwood");
    expect(parsed.filters.minBeds).toBe(2);
    expect(parsed.filters.maxPrice).toBe(4500);
    expect(parsed.filters.flooringType).toBe("hardwood");
    expect(parsed.filters.lightingLevel).toBe("high");
    expect(parsed.neighborhoods).toContain("Mission");
  });

  it("extracts SoMa alias", () => {
    const parsed = parseQuery("studio in soma under 2000");
    expect(parsed.neighborhoods).toContain("SoMa");
    expect(parsed.filters.maxPrice).toBe(2000);
  });

  it("handles price range", () => {
    const parsed = parseQuery("$2500-$4000 2 bed");
    expect(parsed.filters.minPrice).toBe(2500);
    expect(parsed.filters.maxPrice).toBe(4000);
  });

  it("detects in-unit laundry", () => {
    const parsed = parseQuery("Noe Valley in-unit laundry");
    expect(parsed.filters.laundryOption).toBe("in_unit");
    expect(parsed.neighborhoods).toContain("Noe Valley");
  });

  it("detects negated carpet", () => {
    const parsed = parseQuery("2 bed no carpet");
    expect((parsed.filters as { excludeFlooringType?: string }).excludeFlooringType).toBe("carpet");
  });
});

describe("mergeQueryFilters", () => {
  it("prefers URL params over NLP", () => {
    const merged = mergeQueryFilters({ minBeds: 3 }, { minBeds: 2, maxPrice: 4000 });
    expect(merged.minBeds).toBe(3);
    expect(merged.maxPrice).toBe(4000);
  });
});

describe("memory learner", () => {
  it("merges neighborhoods from search", () => {
    const parsed = parseQuery("Mission hardwood under 4000");
    const memory = learnFromSearch(null, "user-1", parsed, "Mission hardwood under 4000", 4000);
    expect(memory.preferredNeighborhoods).toContain("Mission");
    expect(memory.preferredFlooring).toContain("hardwood");
    expect(memory.maxBudgetHint).toBe(4000);
  });

  it("learns from listing interaction", () => {
    const memory = learnFromListingInteraction(null, "user-1", {
      neighborhood: "Castro",
      flooringType: "tile",
    });
    expect(memory.preferredNeighborhoods).toContain("Castro");
    expect(memory.preferredFlooring).toContain("tile");
  });
});

describe("rankWithMemory", () => {
  const listing: Listing = {
    id: "1",
    source: "mock",
    title: "Test",
    neighborhood: "Mission",
    price: 3500,
    bedrooms: 2,
    bathrooms: 1,
    flooringType: "hardwood",
    imageUrls: [],
    listedAt: "2026-04-01T12:00:00Z",
    url: "https://example.com/1",
    score: 0.5,
  };

  it("boosts preferred neighborhood", () => {
    const ranked = rankWithMemory([listing], {
      userId: "u1",
      preferredNeighborhoods: ["Mission"],
      updatedAt: new Date().toISOString(),
    });
    expect(ranked[0]?.score).toBeGreaterThan(0.5);
  });
});
