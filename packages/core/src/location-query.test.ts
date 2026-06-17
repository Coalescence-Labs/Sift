import { describe, expect, it } from "vitest";
import {
  normalizeLocationQueryInput,
  validateLocationQueryInput,
  validateLocationQueryWithTiming,
} from "./location-query";

describe("location-query", () => {
  it("normalizes whitespace", () => {
    expect(normalizeLocationQueryInput("  Mission   District  ")).toBe("Mission District");
  });

  it("rejects unsupported characters", () => {
    const result = validateLocationQueryInput("Mission @#$");
    expect(result.ok).toBe(false);
  });

  it("rejects too-long input", () => {
    const result = validateLocationQueryInput("a".repeat(100));
    expect(result.ok).toBe(false);
  });

  it("reports timing on success", () => {
    const result = validateLocationQueryWithTiming("94110");
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.normalized).toBe("94110");
  });
});
