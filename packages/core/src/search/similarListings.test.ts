import { describe, expect, it } from "vitest";
import { findSimilarListings } from "./similarListings";
import type { Listing } from "../listing-schema";

const base: Listing = {
  id: "base",
  source: "mock",
  title: "Mission Loft",
  neighborhood: "Mission",
  price: 3000,
  bedrooms: 2,
  bathrooms: 1,
  sqft: 900,
  imageUrls: [],
  listedAt: "2026-04-01T12:00:00Z",
  url: "https://example.com/base",
  score: 0.5,
};

function listing(overrides: Partial<Listing>): Listing {
  return { ...base, ...overrides };
}

describe("findSimilarListings", () => {
  it("prefers same neighborhood and price band", () => {
    const peers = [
      listing({ id: "a", neighborhood: "Mission", price: 3100 }),
      listing({ id: "b", neighborhood: "Marina", price: 3100 }),
      listing({ id: "c", neighborhood: "Mission", price: 5000 }),
    ];
    const similar = findSimilarListings(base, peers);
    expect(similar[0]?.id).toBe("a");
  });

  it("excludes the base listing", () => {
    const similar = findSimilarListings(base, [base, listing({ id: "other" })]);
    expect(similar.every((item) => item.id !== "base")).toBe(true);
  });

  it("returns empty when no peers match", () => {
    const similar = findSimilarListings(
      base,
      [listing({ id: "far", neighborhood: "Marina", price: 9000, bedrooms: 0, bathrooms: 0 })],
    );
    expect(similar).toHaveLength(0);
  });
});
