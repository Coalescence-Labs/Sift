export type AdapterId = "bridge_reso" | "bridge_web" | "mock" | "zillow" | (string & {});

export type SourceKind = "mls" | "aggregator" | "public_records" | "internal_mock";

export type FeedLicenseType = "idx" | "vow" | "bbo" | "unknown" | (string & {});

export type DataAccessStatus = "approved" | "pending" | "denied" | "suspended" | "revoked" | "unknown";

export type SyncMode = "query" | "replication";

export interface AdapterContext {
  requestId: string;
  nowIso: string;
  userId?: string;
}

export interface AdapterAuthConfig {
  mode: "bearer_token" | "oauth" | "api_key";
  token?: string;
  apiKey?: string;
  clientId?: string;
  clientSecret?: string;
}

export interface AdapterRateLimit {
  hourlyLimit?: number;
  burstPerMinute?: number;
}

export interface AdapterCapabilities {
  supportsQuery: boolean;
  supportsReplication: boolean;
  supportsMetadata: boolean;
  supportsFieldRules: boolean;
  supportsMediaUrls: boolean;
  supportsGeoSearch: boolean;
  supportsFeedTypeSplit: boolean;
  supportsServerSideSort: boolean;
  supportsServerSideFilter: boolean;
  maxPageSize: number;
}

export interface AdapterDatasetRef {
  datasetId: string;
  feedType?: FeedLicenseType;
  region?: string;
}

export interface AdapterConfig {
  id: AdapterId;
  kind: SourceKind;
  displayName: string;
  auth: AdapterAuthConfig;
  dataset: AdapterDatasetRef;
  rateLimit?: AdapterRateLimit;
  enabled: boolean;
  priority: number;
}

export interface ListingQueryInput {
  q?: string;
  minPrice?: number;
  maxPrice?: number;
  minBeds?: number;
  minBaths?: number;
  minSqft?: number;
  maxSqft?: number;
  laundryOption?: "in_unit" | "on_site" | "none";
  latitude?: number;
  longitude?: number;
  radiusMiles?: number;
  sortBy?: "relevance" | "price_asc" | "price_desc" | "newest";
  pageSize?: number;
  cursor?: string;
}

export interface SyncCursor {
  value: string;
}

export interface SourceCompliance {
  sourceId: AdapterId;
  sourceKind: SourceKind;
  licenseType?: FeedLicenseType;
  dataAccessStatus?: DataAccessStatus;
  attributionRequired?: boolean;
  allowedFieldKeys?: string[];
  recordFeedTypes?: FeedLicenseType[];
}

export interface SourceDiagnostics {
  rawId?: string;
  rawModifiedAt?: string;
  warnings?: string[];
}

export interface CanonicalListing {
  id: string;
  sourceListingId: string;
  source: string;
  title: string;
  neighborhood?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  price?: number;
  bedrooms?: number;
  bathrooms?: number;
  sqft?: number;
  laundryOption?: "in_unit" | "on_site" | "none";
  flooringType?: string;
  lightingLevel?: "low" | "medium" | "high";
  imageUrls: string[];
  listedAt?: string;
  modifiedAt?: string;
  url?: string;
  latitude?: number;
  longitude?: number;
  score?: number;
  compliance: SourceCompliance;
  diagnostics?: SourceDiagnostics;
}

export interface QueryResult {
  records: CanonicalListing[];
  nextCursor?: string;
  totalApprox?: number;
  sourceLatencyMs: number;
}

export interface SyncResult {
  upserts: CanonicalListing[];
  deletes: string[];
  nextSyncCursor?: SyncCursor;
  sourceLatencyMs: number;
}

export interface AdapterHealth {
  ok: boolean;
  message?: string;
  checkedAtIso: string;
}

export interface AdapterMetadata {
  fields: Array<{ key: string; type: string; nullable: boolean }>;
  enums?: Record<string, string[]>;
  raw?: unknown;
}

export interface ListingSourceAdapter {
  readonly config: AdapterConfig;
  getCapabilities(): AdapterCapabilities;
  healthCheck(ctx: AdapterContext): Promise<AdapterHealth>;
  queryListings(input: ListingQueryInput, ctx: AdapterContext): Promise<QueryResult>;
  syncListings(mode: SyncMode, cursor: SyncCursor | undefined, ctx: AdapterContext): Promise<SyncResult>;
  getMetadata?(ctx: AdapterContext): Promise<AdapterMetadata>;
}
