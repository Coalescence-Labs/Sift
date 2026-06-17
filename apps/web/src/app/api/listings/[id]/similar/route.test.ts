import { describe, expect, it, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

const mockFindById = vi.fn();
const mockSearch = vi.fn();

vi.mock("@/lib/db", () => ({
  initDb: vi.fn().mockResolvedValue(undefined),
  isDbAvailable: vi.fn().mockReturnValue(true),
  getListingsRepo: () => ({ findById: mockFindById, search: mockSearch }),
  getFallbackListings: vi.fn(),
  getListingsFromProvider: vi.fn(),
}));

import { GET } from "./route";

const baseListing = {
  id: "l1",
  source: "mock",
  title: "Mission Loft",
  neighborhood: "Mission",
  price: 3000,
  bedrooms: 2,
  bathrooms: 1,
  imageUrls: [],
  listedAt: "2026-04-01T12:00:00Z",
  url: "https://example.com/l1",
  score: 0.5,
};

describe("GET /api/listings/[id]/similar", () => {
  beforeEach(() => {
    mockFindById.mockReset();
    mockSearch.mockReset();
    mockFindById.mockResolvedValue(baseListing);
    mockSearch.mockResolvedValue([
      baseListing,
      { ...baseListing, id: "l2", price: 3100 },
      { ...baseListing, id: "l3", neighborhood: "Marina", price: 9000 },
    ]);
  });

  it("returns similar listings", async () => {
    const req = new NextRequest("http://localhost/api/listings/l1/similar");
    const res = await GET(req, { params: Promise.resolve({ id: "l1" }) });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.count).toBeGreaterThan(0);
    expect(body.listings.some((item: { id: string }) => item.id === "l1")).toBe(false);
  });

  it("returns 404 when listing missing", async () => {
    mockFindById.mockResolvedValue(null);
    const req = new NextRequest("http://localhost/api/listings/missing/similar");
    const res = await GET(req, { params: Promise.resolve({ id: "missing" }) });
    expect(res.status).toBe(404);
  });
});
