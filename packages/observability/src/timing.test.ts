import { beforeEach, describe, expect, it } from "vitest";
import {
  getRequestDurationStats,
  percentile,
  recordRequestDuration,
  resetTimingSamples,
  startTimer,
} from "./timing";

describe("timing", () => {
  beforeEach(() => {
    resetTimingSamples();
  });

  it("measures elapsed time", () => {
    const end = startTimer();
    const ms = end();
    expect(ms).toBeGreaterThanOrEqual(0);
  });

  it("computes percentiles", () => {
    expect(percentile([], 95)).toBe(0);
    expect(percentile([10, 20, 30, 40, 100], 50)).toBe(30);
    expect(percentile([10, 20, 30, 40, 100], 95)).toBe(100);
  });

  it("tracks route duration stats", () => {
    recordRequestDuration("api.listings", 100);
    recordRequestDuration("api.listings", 200);
    recordRequestDuration("api.listings", 300);

    const stats = getRequestDurationStats("api.listings");
    expect(stats.count).toBe(3);
    expect(stats.p50Ms).toBe(200);
    expect(stats.p95Ms).toBe(300);
  });
});
