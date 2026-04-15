import type {
  AdapterCapabilities,
  AdapterConfig,
  AdapterContext,
  AdapterHealth,
  ListingQueryInput,
  ListingSourceAdapter,
  QueryResult,
  SyncCursor,
  SyncMode,
  SyncResult,
} from "../types";
import { AdapterError } from "../errors";
import { BridgeClient } from "./bridge.client";
import { mapResoProperty } from "./bridge.mapper";

declare const Bun: { env: Record<string, string | undefined> } | undefined;

function env(key: string): string {
  if (typeof Bun !== "undefined") {
    return Bun.env[key] ?? "";
  }
  return "";
}

export class BridgeResoAdapter implements ListingSourceAdapter {
  readonly config: AdapterConfig;
  private readonly client: BridgeClient;

  constructor(config?: AdapterConfig) {
    this.config = config ?? configFromEnv();
    this.client = new BridgeClient({
      baseUrl: env("BRIDGE_BASE_URL") || "https://api.bridgedataoutput.com",
      serverToken: this.config.auth.token ?? "",
      datasetId: this.config.dataset.datasetId,
    });
  }

  getCapabilities(): AdapterCapabilities {
    return {
      supportsQuery: true,
      supportsReplication: true,
      supportsMetadata: true,
      supportsFieldRules: true,
      supportsMediaUrls: true,
      supportsGeoSearch: true,
      supportsFeedTypeSplit: true,
      supportsServerSideSort: true,
      supportsServerSideFilter: true,
      maxPageSize: 200,
    };
  }

  async healthCheck(ctx: AdapterContext): Promise<AdapterHealth> {
    const ok = await this.client.checkHealth();
    return {
      ok,
      message: ok ? "Bridge API reachable" : "Bridge API unreachable",
      checkedAtIso: ctx.nowIso,
    };
  }

  async queryListings(
    input: ListingQueryInput,
    ctx: AdapterContext,
  ): Promise<QueryResult> {
    const filter = buildODataFilter(input);
    const skip = input.cursor ? Number(input.cursor) : 0;
    const top = input.pageSize ?? 50;

    const start = Date.now();
    const res = await this.client.fetchProperties({
      filter: filter || undefined,
      top,
      skip,
      orderby: mapSortToOData(input.sortBy),
    });
    const sourceLatencyMs = Date.now() - start;

    const records = (res.value as Record<string, unknown>[]).map(
      mapResoProperty,
    );
    const nextSkip = skip + records.length;

    return {
      records,
      nextCursor:
        records.length === top ? String(nextSkip) : undefined,
      totalApprox: res["@odata.count"],
      sourceLatencyMs,
    };
  }

  async syncListings(
    mode: SyncMode,
    cursor: SyncCursor | undefined,
    ctx: AdapterContext,
  ): Promise<SyncResult> {
    if (mode === "replication") {
      const start = Date.now();
      const res = await this.client.fetchReplication(cursor?.value);
      const sourceLatencyMs = Date.now() - start;

      const upserts = (res.value as Record<string, unknown>[]).map(
        mapResoProperty,
      );
      const nextLink = res["@odata.nextLink"];

      return {
        upserts,
        deletes: [],
        nextSyncCursor: nextLink ? { value: nextLink } : undefined,
        sourceLatencyMs,
      };
    }

    const queryResult = await this.queryListings({}, ctx);
    return {
      upserts: queryResult.records,
      deletes: [],
      nextSyncCursor: queryResult.nextCursor
        ? { value: queryResult.nextCursor }
        : undefined,
      sourceLatencyMs: queryResult.sourceLatencyMs,
    };
  }
}

function configFromEnv(): AdapterConfig {
  const token = env("BRIDGE_SERVER_TOKEN");
  const datasetId = env("BRIDGE_DATASET_ID");

  if (!token || !datasetId) {
    throw new AdapterError({
      code: "BAD_REQUEST",
      message:
        "BRIDGE_SERVER_TOKEN and BRIDGE_DATASET_ID env vars are required",
      sourceId: "bridge_reso",
      retryable: false,
    });
  }

  return {
    id: "bridge_reso",
    kind: "mls",
    displayName: "Bridge Interactive RESO",
    auth: { mode: "bearer_token", token },
    dataset: { datasetId },
    enabled: true,
    priority: 1,
  };
}

function buildODataFilter(input: ListingQueryInput): string {
  const clauses: string[] = [];

  if (input.minPrice != null)
    clauses.push(`ListPrice ge ${input.minPrice}`);
  if (input.maxPrice != null)
    clauses.push(`ListPrice le ${input.maxPrice}`);
  if (input.minBeds != null)
    clauses.push(`BedroomsTotal ge ${input.minBeds}`);
  if (input.minBaths != null)
    clauses.push(`BathroomsTotalDecimal ge ${input.minBaths}`);
  if (input.minSqft != null)
    clauses.push(`LivingArea ge ${input.minSqft}`);
  if (input.maxSqft != null)
    clauses.push(`LivingArea le ${input.maxSqft}`);

  if (input.latitude != null && input.longitude != null && input.radiusMiles != null) {
    const radiusKm = input.radiusMiles * 1.60934;
    clauses.push(
      `geo.distance(Coordinates, geography'POINT(${input.longitude} ${input.latitude})') le ${radiusKm}`,
    );
  }

  return clauses.join(" and ");
}

function mapSortToOData(
  sortBy?: ListingQueryInput["sortBy"],
): string | undefined {
  switch (sortBy) {
    case "price_asc":
      return "ListPrice asc";
    case "price_desc":
      return "ListPrice desc";
    case "newest":
      return "ListingContractDate desc";
    default:
      return undefined;
  }
}
