import { describe, expect, it } from "vitest";
import { createListingsProvider } from "./create-provider";
import { ListingsProvider } from "./listings-provider";
import { MockAdapter } from "../adapters/mock/mock.adapter";
import { toApiListing } from "./to-api-listing";

describe("createListingsProvider", () => {
  it("returns provider with mock adapter", () => {
    const provider = createListingsProvider();
    expect(provider.getAdapterIds()).toContain("mock");
  });
});

describe("ListingsProvider syncAll", () => {
  it("syncs replication-capable adapters", async () => {
    const provider = new ListingsProvider([new MockAdapter()]);
    const results = await provider.syncAll({ requestId: "1", nowIso: new Date().toISOString() });
    expect(results.length).toBe(1);
    expect(results[0]?.upserts.length).toBeGreaterThan(0);
  });
});

describe("toApiListing", () => {
  it("maps canonical listing fields", () => {
    const listing = toApiListing({
      id: "c1",
      sourceListingId: "s1",
      source: "mock",
      title: "Title",
      neighborhood: "Mission",
      price: 2000,
      bedrooms: 2,
      bathrooms: 1,
      imageUrls: [],
      compliance: { sourceId: "mock", sourceKind: "internal_mock" },
    });
    expect(listing.neighborhood).toBe("Mission");
    expect(listing.price).toBe(2000);
  });
});
