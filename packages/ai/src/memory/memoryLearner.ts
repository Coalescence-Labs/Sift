import type { UserMemoryRecord } from "../memory/mastraMemory";
import type { ParsedQuery } from "../nlp/queryParser";

const MAX_PREFERENCES = 8;

function mergeUnique(existing: string[] | undefined, additions: string[]): string[] {
  const set = new Set(existing ?? []);
  for (const item of additions) set.add(item);
  return [...set].slice(-MAX_PREFERENCES);
}

export function learnFromSearch(
  memory: UserMemoryRecord | null,
  userId: string,
  parsed: ParsedQuery,
  freeText: string,
  maxPrice?: number,
): UserMemoryRecord {
  const now = new Date().toISOString();
  return {
    userId,
    lastQuery: freeText || memory?.lastQuery,
    preferredNeighborhoods: mergeUnique(memory?.preferredNeighborhoods, parsed.neighborhoods),
    preferredFlooring: mergeUnique(
      memory?.preferredFlooring,
      parsed.filters.flooringType ? [parsed.filters.flooringType] : [],
    ),
    maxBudgetHint: maxPrice ?? parsed.filters.maxPrice ?? memory?.maxBudgetHint,
    updatedAt: now,
  };
}

export function learnFromListingInteraction(
  memory: UserMemoryRecord | null,
  userId: string,
  listing: { neighborhood: string; flooringType?: string },
): UserMemoryRecord {
  const now = new Date().toISOString();
  return {
    userId,
    lastQuery: memory?.lastQuery,
    preferredNeighborhoods: mergeUnique(memory?.preferredNeighborhoods, [listing.neighborhood]),
    preferredFlooring: mergeUnique(
      memory?.preferredFlooring,
      listing.flooringType ? [listing.flooringType] : [],
    ),
    maxBudgetHint: memory?.maxBudgetHint,
    updatedAt: now,
  };
}
