import { describe, expect, it } from "vitest";
import { AdapterError } from "./errors";

describe("AdapterError", () => {
  it("carries adapter metadata", () => {
    const err = new AdapterError({
      code: "BAD_REQUEST",
      message: "failed",
      sourceId: "mock",
      retryable: false,
    });
    expect(err.message).toBe("failed");
    expect(err.sourceId).toBe("mock");
  });
});
