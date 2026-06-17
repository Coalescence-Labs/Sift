import { describe, expect, it } from "vitest";
import { computeCommuteEstimates, estimateCommuteMinutes } from "./commuteContext";
import type { Listing } from "@sift/core";

const listing: Listing = {
  id: "1",
  source: "mock",
  title: "Mission home",
  neighborhood: "Mission",
  price: 3000,
  bedrooms: 2,
  bathrooms: 1,
  imageUrls: [],
  listedAt: "2026-04-01T12:00:00Z",
  url: "https://example.com/1",
  score: 0.5,
  latitude: 37.75,
  longitude: -122.42,
};

describe("commuteContext", () => {
  it("estimates commute minutes from distance", () => {
    expect(estimateCommuteMinutes(3.6)).toBe(12);
  });

  it("computes POI commute estimates when coordinates exist", () => {
    const estimates = computeCommuteEstimates(listing);
    expect(estimates.length).toBeGreaterThan(0);
    expect(estimates[0]?.distanceMiles).toBeGreaterThan(0);
    expect(estimates[0]?.estimatedMinutes).toBeGreaterThan(0);
  });

  it("returns null distances without listing coordinates", () => {
    const estimates = computeCommuteEstimates({ ...listing, latitude: undefined, longitude: undefined });
    expect(estimates.every((item) => item.distanceMiles === null)).toBe(true);
  });
});
