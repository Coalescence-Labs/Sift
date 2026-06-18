import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/db", () => ({
  initDb: vi.fn().mockResolvedValue(undefined),
  isDbAvailable: vi.fn().mockReturnValue(true),
}));

vi.mock("@sift/db", () => ({
  checkDbConnection: vi.fn().mockResolvedValue(true),
}));

import { GET as healthGet } from "./route";

describe("GET /api/health", () => {
  it("returns health payload", async () => {
    const res = await healthGet();
    const body = await res.json();
    expect(body.version).toBe("0.1.0");
    expect(body.checks).toBeDefined();
    expect(body.checks.database).toBe(true);
  });
});
