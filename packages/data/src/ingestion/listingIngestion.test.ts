import { describe, expect, it } from "vitest";
import { MockAdapter, ListingsProvider, processIncomingListings } from "@sift/data";

describe("MockAdapter", () => {
  it("returns listings for query", async () => {
    const adapter = new MockAdapter();
    const result = await adapter.queryListings({ minBeds: 1 }, {
      requestId: "1",
      nowIso: new Date().toISOString(),
    });
    expect(result.records.length).toBeGreaterThan(0);
  });

  it("supports replication sync", async () => {
    const adapter = new MockAdapter();
    expect(adapter.getCapabilities().supportsReplication).toBe(true);
    const result = await adapter.syncListings("replication", undefined, {
      requestId: "1",
      nowIso: new Date().toISOString(),
    });
    expect(result.upserts.length).toBeGreaterThan(0);
  });
});

describe("ListingsProvider", () => {
  it("queries first available adapter", async () => {
    const provider = new ListingsProvider([new MockAdapter()]);
    const result = await provider.query({}, { requestId: "1", nowIso: new Date().toISOString() });
    expect(result.records.length).toBeGreaterThan(0);
  });
});

describe("processIncomingListings", () => {
  it("accepts valid listings and rejects invalid", () => {
    const result = processIncomingListings(
      [
        {
          id: "ok-1",
          source: "test",
          title: "Valid Listing",
          neighborhood: "Mission",
          price: 2000,
          bedrooms: 2,
          bathrooms: 1,
          url: "https://example.com/ok-1",
          listedAt: "2026-04-01T12:00:00Z",
        },
        { title: "missing fields" },
      ],
      { defaultSource: "test" },
    );
    expect(result.accepted).toHaveLength(1);
    expect(result.rejected).toHaveLength(1);
  });

  it("deduplicates by id", () => {
    const payload = {
      id: "dup-1",
      source: "test",
      title: "Dup",
      neighborhood: "Mission",
      price: 2000,
      bedrooms: 1,
      bathrooms: 1,
      url: "https://example.com/dup",
      listedAt: "2026-04-01T12:00:00Z",
    };
    const result = processIncomingListings([payload, payload], { defaultSource: "test" });
    expect(result.accepted).toHaveLength(1);
    expect(result.duplicates).toHaveLength(1);
  });
});
