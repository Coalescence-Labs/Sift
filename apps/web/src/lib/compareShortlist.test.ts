import { beforeEach, describe, expect, it } from "vitest";
import {
  clearCompareShortlist,
  MAX_COMPARE_LISTINGS,
  readCompareShortlist,
  toggleCompareShortlistId,
  writeCompareShortlist,
} from "./compareShortlist";

describe("compareShortlist", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("persists ids in localStorage", () => {
    writeCompareShortlist(["a", "b"]);
    expect(readCompareShortlist()).toEqual(["a", "b"]);
  });

  it("toggles ids and enforces max size", () => {
    for (let index = 0; index < MAX_COMPARE_LISTINGS; index += 1) {
      toggleCompareShortlistId(`id-${index}`);
    }
    const full = readCompareShortlist();
    expect(full).toHaveLength(MAX_COMPARE_LISTINGS);
    toggleCompareShortlistId("overflow");
    expect(readCompareShortlist()).toEqual(full);
    toggleCompareShortlistId("id-0");
    expect(readCompareShortlist()).not.toContain("id-0");
  });

  it("clears shortlist", () => {
    writeCompareShortlist(["a"]);
    clearCompareShortlist();
    expect(readCompareShortlist()).toEqual([]);
  });
});
