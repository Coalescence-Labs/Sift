import { beforeEach, describe, expect, it } from "vitest";
import { incrementMetric, resetMetrics } from "@sift/observability";
import { GET as metricsGet } from "./route";

describe("GET /api/metrics", () => {
  beforeEach(() => {
    resetMetrics();
  });

  it("returns in-process counters and timing stats", async () => {
    incrementMetric("api.listings.request");
    const res = await metricsGet();
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.counters["api.listings.request"]).toBe(1);
    expect(body.requestTimings).toMatchObject({
      sampleCount: expect.any(Number),
      p50Ms: expect.any(Number),
      p95Ms: expect.any(Number),
    });
    expect(typeof body.uptimeSeconds).toBe("number");
  });
});
