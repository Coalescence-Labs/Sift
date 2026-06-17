import { describe, expect, it } from "vitest";
import { incrementMetric, logInfo, getAllMetrics, getMetric, resetMetrics } from "./index";

describe("observability", () => {
  it("increments metrics without throwing", () => {
    expect(() => incrementMetric("test.metric")).not.toThrow();
  });

  it("exposes all counters", () => {
    resetMetrics();
    incrementMetric("a");
    incrementMetric("a");
    incrementMetric("b");
    expect(getAllMetrics()).toEqual({ a: 2, b: 1 });
    expect(getMetric("a")).toBe(2);
    expect(getMetric("missing")).toBe(0);
  });

  it("logs info without throwing", () => {
    expect(() => logInfo("test.event", { ok: true })).not.toThrow();
  });
});
