import type { Listing } from "@sift/core";
import type { UserMemoryRecord } from "../memory/mastraMemory";

export function rankWithMemory(listings: Listing[], memory: UserMemoryRecord | null): Listing[] {
  if (!memory) return listings;

  return [...listings]
    .map((listing) => {
      let boost = 0;

      if (memory.preferredNeighborhoods?.includes(listing.neighborhood)) boost += 0.05;
      if (memory.preferredFlooring?.includes(listing.flooringType ?? "")) boost += 0.03;
      if (memory.maxBudgetHint && listing.price <= memory.maxBudgetHint) boost += 0.04;

      return {
        ...listing,
        score: Math.min(1, listing.score + boost),
      };
    })
    .sort((a, b) => b.score - a.score);
}
