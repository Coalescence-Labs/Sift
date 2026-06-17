import { describe, expect, it } from "vitest";
import { InMemoryMastraStore } from "./mastraMemory";

describe("InMemoryMastraStore", () => {
  it("stores and retrieves records", async () => {
    const store = new InMemoryMastraStore();
    await store.upsert({
      userId: "u1",
      preferredNeighborhoods: ["Mission"],
      updatedAt: new Date().toISOString(),
    });
    const record = await store.get("u1");
    expect(record?.preferredNeighborhoods).toContain("Mission");
  });
});
