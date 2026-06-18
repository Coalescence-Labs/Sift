import { describe, expect, it } from "vitest";
import { ListingsProvider } from "./listings-provider";
import { MockAdapter } from "../adapters/mock/mock.adapter";
import { AdapterError } from "../adapters/errors";

describe("ListingsProvider fallback", () => {
  it("falls through when adapter throws", async () => {
    const failing = new MockAdapter();
    failing.queryListings = async () => {
      throw new AdapterError({
        code: "UNKNOWN",
        message: "boom",
        sourceId: "mock",
        retryable: false,
      });
    };
    const provider = new ListingsProvider([failing]);
    const result = await provider.query({}, { requestId: "1", nowIso: new Date().toISOString() });
    expect(result.records).toEqual([]);
  });
});
