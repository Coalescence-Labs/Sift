import { describe, expect, it } from "vitest";
import {
  filterListings,
  rankListings,
  sortListingsByMode,
  validateLocationQueryInput,
  validateLocationQueryWithTiming,
} from "../index";
import type { Listing } from "../listing-schema";

const baseListing: Listing = {
  id: "test-1",
  source: "mock",
  title: "Mission Loft",
  neighborhood: "Mission",
  price: 3000,
  bedrooms: 2,
  bathrooms: 1,
  sqft: 900,
  laundryOption: "in_unit",
  flooringType: "hardwood",
  lightingLevel: "high",
  imageUrls: [],
  listedAt: "2026-04-01T12:00:00Z",
  url: "https://example.com/1",
  score: 0.5,
  latitude: 37.7599,
  longitude: -122.4148,
};

describe("filterListings", () => {
  it("filters by price and beds", () => {
    const results = filterListings([baseListing], { minPrice: 2500, minBeds: 2 });
    expect(results).toHaveLength(1);
  });

  it("excludes when price too high", () => {
    const results = filterListings([baseListing], { maxPrice: 2000 });
    expect(results).toHaveLength(0);
  });

  it("filters by free-text query", () => {
    const results = filterListings([baseListing], { q: "mission" });
    expect(results).toHaveLength(1);
  });
});

describe("sortListingsByMode", () => {
  const listings: Listing[] = [
    { ...baseListing, id: "a", price: 4000, bedrooms: 3, sqft: 1200, listedAt: "2026-04-02T12:00:00Z" },
    { ...baseListing, id: "b", price: 2000, bedrooms: 1, sqft: 600, listedAt: "2026-04-01T12:00:00Z" },
  ];

  it("sorts price ascending", () => {
    const sorted = sortListingsByMode(listings, "price_asc");
    expect(sorted[0]?.id).toBe("b");
  });

  it("sorts price descending", () => {
    const sorted = sortListingsByMode(listings, "price_desc");
    expect(sorted[0]?.id).toBe("a");
  });

  it("sorts by distance from origin", () => {
    const sorted = sortListingsByMode(listings, "distance", {
      latitude: 37.7749,
      longitude: -122.4194,
    });
    expect(sorted.length).toBe(2);
  });
});

describe("rankListings", () => {
  it("orders by score descending", () => {
    const listings = [
      { ...baseListing, id: "low", score: 0.2 },
      { ...baseListing, id: "high", score: 0.9 },
    ];
    const ranked = rankListings(listings);
    expect(ranked[0]?.id).toBe("high");
  });
});

describe("location query validation", () => {
  it("accepts valid location", () => {
    const result = validateLocationQueryInput("Mission District, SF");
    expect(result.ok).toBe(true);
  });

  it("rejects too short input", () => {
    const result = validateLocationQueryInput(" ");
    expect(result.ok).toBe(false);
  });

  it("completes within timing budget", () => {
    const result = validateLocationQueryWithTiming("94110", 150);
    expect(result.ok).toBe(true);
    expect(result.elapsedMs).toBeLessThan(150);
  });
});
