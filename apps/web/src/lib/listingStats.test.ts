import { describe, expect, it } from "vitest";
import { computeMarketBandStats, daysOnMarket, pricePerSqft } from "./listingStats";
import type { Listing } from "@sift/core";

const base: Listing = {
  id: "a",
  source: "mock",
  title: "Test",
  neighborhood: "Mission",
  price: 3000,
  bedrooms: 2,
  bathrooms: 1,
  sqft: 1000,
  imageUrls: [],
  listedAt: "2026-04-01T12:00:00Z",
  url: "https://example.com/a",
  score: 0.5,
};

describe("listingStats", () => {
  it("computes days on market", () => {
    const now = new Date("2026-04-11T12:00:00Z");
    expect(daysOnMarket("2026-04-01T12:00:00Z", now)).toBe(10);
  });

  it("computes price per sqft", () => {
    expect(pricePerSqft(3000, 1000)).toBe(3);
    expect(pricePerSqft(3000)).toBeNull();
  });

  it("computes neighborhood market band stats", () => {
    const peers: Listing[] = [
      { ...base, id: "b", price: 2000, sqft: 1000 },
      { ...base, id: "c", neighborhood: "Marina", price: 5000, sqft: 1000 },
    ];
    const stats = computeMarketBandStats(base, [base, ...peers]);
    expect(stats.peerCount).toBe(1);
    expect(stats.medianPricePerSqft).toBe(2);
    expect(stats.listingPricePerSqft).toBe(3);
    expect(stats.priceVsMedianPercent).toBe(50);
  });
});
