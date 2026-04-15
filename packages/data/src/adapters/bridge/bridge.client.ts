import { AdapterError } from "../errors";

export type BridgeApiResponse = {
  value: unknown[];
  "@odata.nextLink"?: string;
  "@odata.count"?: number;
};

interface BridgeClientConfig {
  baseUrl: string;
  serverToken: string;
  datasetId: string;
}

export class BridgeClient {
  private readonly baseUrl: string;
  private readonly serverToken: string;
  private readonly datasetId: string;

  constructor(config: BridgeClientConfig) {
    this.baseUrl = config.baseUrl.replace(/\/+$/, "");
    this.serverToken = config.serverToken;
    this.datasetId = config.datasetId;
  }

  async fetchProperties(params: {
    filter?: string;
    top?: number;
    skip?: number;
    select?: string;
    orderby?: string;
  }): Promise<BridgeApiResponse> {
    const url = new URL(
      `${this.baseUrl}/api/v2/OData/${this.datasetId}/Property`,
    );

    if (params.filter) url.searchParams.set("$filter", params.filter);
    if (params.top != null) url.searchParams.set("$top", String(params.top));
    if (params.skip != null) url.searchParams.set("$skip", String(params.skip));
    if (params.select) url.searchParams.set("$select", params.select);
    if (params.orderby) url.searchParams.set("$orderby", params.orderby);
    url.searchParams.set("access_token", this.serverToken);

    return this.execute(url.toString());
  }

  async fetchReplication(nextLink?: string): Promise<BridgeApiResponse> {
    const url =
      nextLink ??
      `${this.baseUrl}/api/v2/OData/${this.datasetId}/Property/replication`;

    return this.execute(url);
  }

  async checkHealth(): Promise<boolean> {
    try {
      const url = `${this.baseUrl}/api/v2/OData/${this.datasetId}/$metadata`;
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${this.serverToken}` },
      });
      return res.status === 200;
    } catch {
      return false;
    }
  }

  private async execute(url: string): Promise<BridgeApiResponse> {
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${this.serverToken}` },
    });

    this.logRateLimits(res.headers);

    if (res.status === 429) {
      throw new AdapterError({
        code: "RATE_LIMITED",
        message: `Bridge API rate limited (429)`,
        sourceId: "bridge_reso",
      });
    }
    if (res.status === 401 || res.status === 403) {
      throw new AdapterError({
        code: "UNAUTHORIZED",
        message: `Bridge API auth failure (${res.status})`,
        sourceId: "bridge_reso",
        retryable: false,
      });
    }
    if (res.status >= 500) {
      throw new AdapterError({
        code: "UPSTREAM_UNAVAILABLE",
        message: `Bridge API server error (${res.status})`,
        sourceId: "bridge_reso",
      });
    }

    return (await res.json()) as BridgeApiResponse;
  }

  private logRateLimits(headers: Headers): void {
    const appRemaining = headers.get("Application-RateLimit-Remaining");
    const burstRemaining = headers.get("Burst-RateLimit-Remaining");

    if (appRemaining != null || burstRemaining != null) {
      console.debug(
        `[bridge] rate-limit remaining — app: ${appRemaining ?? "?"}, burst: ${burstRemaining ?? "?"}`,
      );
    }
  }
}
