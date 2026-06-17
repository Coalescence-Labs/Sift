import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { ListingComparePanel } from "./ListingComparePanel";
import type { Listing } from "@sift/core";

const listing = (id: string, overrides: Partial<Listing> = {}): Listing => ({
  id,
  source: "mock",
  title: `Listing ${id}`,
  neighborhood: "Mission",
  price: 3000,
  bedrooms: 2,
  bathrooms: 1,
  sqft: 900,
  imageUrls: [],
  listedAt: "2026-04-01T12:00:00Z",
  url: `https://example.com/${id}`,
  score: 0.5,
  ...overrides,
});

describe("ListingComparePanel", () => {
  it("renders comparison table for two listings", () => {
    render(<ListingComparePanel listings={[listing("a"), listing("b", { price: 3500 })]} />);
    expect(screen.getByTestId("listing-compare-panel")).toBeTruthy();
    expect(screen.getByText("Listing a")).toBeTruthy();
    expect(screen.getByText("Listing b")).toBeTruthy();
    expect(screen.getByText("$3,500/mo")).toBeTruthy();
  });

  it("returns null with fewer than two listings", () => {
    const { container } = render(<ListingComparePanel listings={[listing("a")]} />);
    expect(container.firstChild).toBeNull();
  });
});
