import { describe, expect, it } from "vitest";
import { GET as healthGet } from "./route";

describe("GET /api/health", () => {
  it("returns health payload with uptime and timings", async () => {
    const res = await healthGet();
    const body = await res.json();
    expect(body.version).toBeDefined();
    expect(body.checks).toBeDefined();
    expect(body.checks.timingsMs).toBeDefined();
    expect(typeof body.uptimeSeconds).toBe("number");
    expect(body.requestTimings).toMatchObject({
      sampleCount: expect.any(Number),
      p50Ms: expect.any(Number),
      p95Ms: expect.any(Number),
    });
    expect(res.headers.get("Server-Timing")).toMatch(/total;dur=\d+/);
  });
});
