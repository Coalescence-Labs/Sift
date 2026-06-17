import { describe, expect, it } from "vitest";
import { guessOriginFromListings } from "./locationOrigin";
import type { Listing } from "@sift/core";

const listings: Listing[] = [
  {
    id: "1",
    source: "mock",
    title: "Test",
    neighborhood: "Mission",
    price: 3000,
    bedrooms: 2,
    bathrooms: 1,
    address: "123 Valencia St, San Francisco, CA 94110",
    imageUrls: [],
    listedAt: "2026-04-01T12:00:00Z",
    url: "https://example.com/1",
    score: 0.5,
    latitude: 37.75,
    longitude: -122.42,
  },
];

describe("guessOriginFromListings", () => {
  it("matches zip code in address", () => {
    const origin = guessOriginFromListings("94110", listings);
    expect(origin?.latitude).toBe(37.75);
  });

  it("returns undefined when no match", () => {
    const origin = guessOriginFromListings("90210", listings);
    expect(origin).toBeUndefined();
  });
});
