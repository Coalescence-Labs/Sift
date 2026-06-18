import { describe, expect, it, vi } from "vitest";
import { initDb, getListingsRepo } from "./db";

vi.mock("@sift/db", () => ({
  ensureDb: vi.fn().mockResolvedValue(undefined),
  DbListingsRepository: vi.fn(),
  PostgresMastraStore: vi.fn(),
  FavoritesRepository: vi.fn(),
  SavedSearchesRepository: vi.fn(),
}));

describe("db lib", () => {
  it("initializes and returns listings repo", async () => {
    await initDb();
    expect(getListingsRepo()).toBeDefined();
  });
});
