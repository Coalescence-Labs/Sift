import { describe, expect, it } from "vitest";
import { GET as healthGet } from "./route";

describe("GET /api/health", () => {
  it("returns health payload", async () => {
    const res = await healthGet();
    const body = await res.json();
    expect(body.version).toBe("0.1.0");
    expect(body.checks).toBeDefined();
  });
});
