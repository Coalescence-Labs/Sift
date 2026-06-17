import { describe, expect, it } from "vitest";
import { incrementMetric, logInfo } from "./index";

describe("observability", () => {
  it("increments metrics without throwing", () => {
    expect(() => incrementMetric("test.metric")).not.toThrow();
  });

  it("logs info without throwing", () => {
    expect(() => logInfo("test.event", { ok: true })).not.toThrow();
  });
});
