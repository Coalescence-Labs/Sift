import { describe, expect, it, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

const mockSearch = vi.fn();
const mockGet = vi.fn();
const mockUpsert = vi.fn();

vi.mock("@/lib/db", () => ({
  initDb: vi.fn().mockResolvedValue(undefined),
  isDbAvailable: vi.fn().mockReturnValue(true),
  getListingsFromProvider: vi.fn(),
  getListingsRepo: () => ({ search: mockSearch }),
  getMemoryStore: () => ({ get: mockGet, upsert: mockUpsert }),
}));

vi.mock("@/lib/session", () => ({
  getOrCreateUserId: vi.fn().mockResolvedValue("test-user"),
}));

import { GET } from "./route";

const sampleListing = {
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

describe("GET /api/listings", () => {
  beforeEach(() => {
    mockSearch.mockReset();
    mockGet.mockReset();
    mockUpsert.mockReset();
    mockSearch.mockResolvedValue([sampleListing]);
    mockGet.mockResolvedValue(null);
    mockUpsert.mockResolvedValue(undefined);
  });

  it("returns listings for valid query", async () => {
    const req = new NextRequest("http://localhost/api/listings?q=Mission");
    const res = await GET(req);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.count).toBe(1);
    expect(body.parsedQuery.neighborhoods).toContain("Mission");
  });

  it("returns 400 for invalid sort param", async () => {
    const req = new NextRequest("http://localhost/api/listings?sort=invalid_sort");
    const res = await GET(req);
    expect(res.status).toBe(400);
  });
});
