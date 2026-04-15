import type {
  ListingSourceAdapter,
  AdapterConfig,
  AdapterCapabilities,
  AdapterContext,
  AdapterHealth,
  ListingQueryInput,
  QueryResult,
  SyncResult,
  SyncMode,
  SyncCursor,
  CanonicalListing,
} from "../types";
import { sfMockListings } from "../../mock/sf-listings";
import type { Listing } from "@sift/core";

export class MockAdapter implements ListingSourceAdapter {
  readonly config: AdapterConfig;

  constructor(overrides?: Partial<AdapterConfig>) {
    this.config = {
      id: "mock",
      kind: "internal_mock",
      displayName: "SF Mock Dataset",
      auth: { mode: "api_key" },
      dataset: { datasetId: "mock-sf", region: "San Francisco, CA" },
      enabled: true,
      priority: 99,
      ...overrides,
    };
  }

  getCapabilities(): AdapterCapabilities {
    return {
      supportsQuery: true,
      supportsReplication: false,
      supportsMetadata: false,
      supportsFieldRules: false,
      supportsMediaUrls: false,
      supportsGeoSearch: false,
      supportsFeedTypeSplit: false,
      supportsServerSideSort: false,
      supportsServerSideFilter: false,
      maxPageSize: 200,
    };
  }

  async healthCheck(ctx: AdapterContext): Promise<AdapterHealth> {
    return { ok: true, checkedAtIso: ctx.nowIso };
  }

  async queryListings(input: ListingQueryInput, _ctx: AdapterContext): Promise<QueryResult> {
    const t0 = Date.now();
    let filtered = sfMockListings.map((l) => this.toCanonical(l));

    if (input.minPrice != null) filtered = filtered.filter((l) => (l.price ?? 0) >= input.minPrice!);
    if (input.maxPrice != null) filtered = filtered.filter((l) => (l.price ?? 0) <= input.maxPrice!);
    if (input.minBeds != null) filtered = filtered.filter((l) => (l.bedrooms ?? 0) >= input.minBeds!);
    if (input.minBaths != null) filtered = filtered.filter((l) => (l.bathrooms ?? 0) >= input.minBaths!);
    if (input.minSqft != null) filtered = filtered.filter((l) => (l.sqft ?? 0) >= input.minSqft!);
    if (input.maxSqft != null) filtered = filtered.filter((l) => (l.sqft ?? 0) <= input.maxSqft!);
    if (input.laundryOption) filtered = filtered.filter((l) => l.laundryOption === input.laundryOption);

    if (input.q) {
      const q = input.q.toLowerCase();
      filtered = filtered.filter(
        (l) => l.title.toLowerCase().includes(q) || (l.neighborhood?.toLowerCase().includes(q) ?? false),
      );
    }

    const pageSize = input.pageSize ?? 50;
    const offset = input.cursor ? parseInt(input.cursor, 10) : 0;
    const page = filtered.slice(offset, offset + pageSize);
    const hasMore = offset + pageSize < filtered.length;

    return {
      records: page,
      nextCursor: hasMore ? String(offset + pageSize) : undefined,
      totalApprox: filtered.length,
      sourceLatencyMs: Date.now() - t0,
    };
  }

  async syncListings(
    _mode: SyncMode,
    _cursor: SyncCursor | undefined,
    _ctx: AdapterContext,
  ): Promise<SyncResult> {
    const t0 = Date.now();
    return {
      upserts: sfMockListings.map((l) => this.toCanonical(l)),
      deletes: [],
      nextSyncCursor: undefined,
      sourceLatencyMs: Date.now() - t0,
    };
  }

  private toCanonical(listing: Listing): CanonicalListing {
    return {
      id: `mock_${listing.id}`,
      sourceListingId: listing.id,
      source: "mock-open-data",
      title: listing.title,
      neighborhood: listing.neighborhood,
      price: listing.price,
      bedrooms: listing.bedrooms,
      bathrooms: listing.bathrooms,
      sqft: listing.sqft,
      laundryOption: listing.laundryOption,
      flooringType: listing.flooringType,
      lightingLevel: listing.lightingLevel,
      imageUrls: listing.imageUrls,
      listedAt: listing.listedAt,
      url: listing.url,
      score: listing.score,
      latitude: listing.latitude,
      longitude: listing.longitude,
      compliance: {
        sourceId: "mock",
        sourceKind: "internal_mock",
      },
    };
  }
}
