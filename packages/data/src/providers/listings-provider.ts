import type { Listing } from "@sift/core";
import { AdapterError } from "../adapters/errors";
import type {
  AdapterContext,
  ListingQueryInput,
  ListingSourceAdapter,
  QueryResult,
  SyncResult,
} from "../adapters/types";
import { toApiListings } from "./to-api-listing";

export class ListingsProvider {
  private readonly adapters: ListingSourceAdapter[];

  constructor(adapters: ListingSourceAdapter[]) {
    this.adapters = [...adapters].sort((a, b) => a.config.priority - b.config.priority);
  }

  async query(input: ListingQueryInput, ctx: AdapterContext): Promise<QueryResult> {
    const errors: AdapterError[] = [];

    for (const adapter of this.adapters) {
      if (!adapter.config.enabled) continue;
      if (!adapter.getCapabilities().supportsQuery) continue;

      try {
        return await adapter.queryListings(input, ctx);
      } catch (err) {
        const adapterErr =
          err instanceof AdapterError
            ? err
            : new AdapterError({
                code: "UNKNOWN",
                message: String(err),
                sourceId: adapter.config.id,
              });
        errors.push(adapterErr);
      }
    }

    return { records: [], sourceLatencyMs: 0 };
  }

  async getListingsForApi(input: ListingQueryInput, ctx: AdapterContext): Promise<Listing[]> {
    const result = await this.query(input, ctx);
    return toApiListings(result.records);
  }

  async syncAll(ctx: AdapterContext): Promise<SyncResult[]> {
    const results: SyncResult[] = [];

    for (const adapter of this.adapters) {
      if (!adapter.config.enabled) continue;
      if (!adapter.getCapabilities().supportsReplication) continue;

      try {
        const result = await adapter.syncListings("replication", undefined, ctx);
        results.push(result);
      } catch {
        // sync failures are non-fatal; logged by caller
      }
    }

    return results;
  }

  getAdapterIds(): string[] {
    return this.adapters.map((a) => a.config.id);
  }
}
