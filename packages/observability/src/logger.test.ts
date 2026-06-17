import { describe, expect, it } from "vitest";
import { logError } from "./logger";
import { incrementMetric } from "./metrics";

describe("logger", () => {
  it("logs errors without throwing", () => {
    expect(() => logError("test.error", { reason: "x" })).not.toThrow();
  });
});

describe("metrics extended", () => {
  it("accepts arbitrary metric keys", () => {
    expect(() => incrementMetric("api.listings.request")).not.toThrow();
  });
});
