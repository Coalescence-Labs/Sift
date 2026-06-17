import { describe, expect, it } from "vitest";
import { listingsCacheControl } from "./apiHelpers";

describe("apiHelpers", () => {
  it("avoids caching personalized recommended sort", () => {
    expect(listingsCacheControl("recommended")).toBe("private, no-store");
    expect(listingsCacheControl(undefined)).toBe("private, no-store");
  });

  it("allows short private cache for deterministic sorts", () => {
    expect(listingsCacheControl("price_asc")).toContain("max-age=15");
  });
});
