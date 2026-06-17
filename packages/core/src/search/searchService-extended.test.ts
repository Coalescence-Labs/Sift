import { describe, expect, it } from "vitest";
import {
  filterListings,
  sortListingsByMode,
} from "./searchService";
import type { Listing } from "../listing-schema";

const listing = (overrides: Partial<Listing>): Listing => ({
  id: "x",
  source: "mock",
  title: "T",
  neighborhood: "Mission",
  price: 2000,
  bedrooms: 2,
  bathrooms: 1,
  imageUrls: [],
  listedAt: "2026-04-01T12:00:00Z",
  url: "https://example.com/x",
  score: 0.5,
  ...overrides,
});

describe("searchService extended", () => {
  it("filters laundry flooring and lighting", () => {
    const items = [
      listing({ id: "1", laundryOption: "in_unit", flooringType: "hardwood", lightingLevel: "high" }),
      listing({ id: "2", laundryOption: "none", flooringType: "carpet", lightingLevel: "low" }),
    ];
    expect(filterListings(items, { laundryOption: "in_unit" })).toHaveLength(1);
    expect(filterListings(items, { flooringType: "hardwood" })).toHaveLength(1);
    expect(filterListings(items, { lightingLevel: "high" })).toHaveLength(1);
  });

  it("sorts sqft and bedroom modes", () => {
    const items = [
      listing({ id: "a", sqft: 1000, bedrooms: 3 }),
      listing({ id: "b", sqft: 500, bedrooms: 1 }),
    ];
    expect(sortListingsByMode(items, "sqft_asc")[0]?.id).toBe("b");
    expect(sortListingsByMode(items, "bedrooms_desc")[0]?.id).toBe("a");
    expect(sortListingsByMode(items, "listed_oldest")[0]?.id).toBe("a");
  });
});
