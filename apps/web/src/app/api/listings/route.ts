import { queryToFilters, InMemoryMastraStore, rankWithMemory } from "@sift/ai";
import { filterListings, listingQuerySchema, rankListings } from "@sift/core";
import { sfMockListings } from "@sift/data";
import { incrementMetric, logInfo } from "@sift/observability";
import { NextRequest, NextResponse } from "next/server";

const memoryStore = new InMemoryMastraStore();

function getOptionalParam(params: URLSearchParams, key: string): string | undefined {
  const value = params.get(key);
  if (value === null || value.trim() === "") return undefined;
  return value;
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  const params = request.nextUrl.searchParams;
  const userId = params.get("userId") ?? "guest";
  const freeText = getOptionalParam(params, "q") ?? "";
  const nlp = queryToFilters(freeText);

  const parsed = listingQuerySchema.safeParse({
    q: freeText || undefined,
    minPrice: getOptionalParam(params, "minPrice") ?? nlp.minPrice,
    maxPrice: getOptionalParam(params, "maxPrice") ?? nlp.maxPrice,
    minBeds: getOptionalParam(params, "minBeds") ?? nlp.minBeds,
    maxBeds: getOptionalParam(params, "maxBeds"),
    minBaths: getOptionalParam(params, "minBaths") ?? nlp.minBaths,
    maxBaths: getOptionalParam(params, "maxBaths"),
    minSqft: getOptionalParam(params, "minSqft"),
    maxSqft: getOptionalParam(params, "maxSqft"),
    laundryOption: getOptionalParam(params, "laundryOption"),
    flooringType: getOptionalParam(params, "flooringType") ?? nlp.flooringType,
    lightingLevel: getOptionalParam(params, "lightingLevel") ?? nlp.lightingLevel,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid query parameters", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  incrementMetric("api.listings.request");
  const memory = await memoryStore.get(userId);
  const filtered = filterListings(sfMockListings, parsed.data);
  const ranked = rankWithMemory(rankListings(filtered), memory);

  await memoryStore.upsert({
    userId,
    lastQuery: freeText || undefined,
    preferredNeighborhoods: memory?.preferredNeighborhoods ?? [],
    preferredFlooring: memory?.preferredFlooring ?? [],
    maxBudgetHint: parsed.data.maxPrice ?? memory?.maxBudgetHint,
    updatedAt: new Date().toISOString(),
  });

  logInfo("api.listings.response", {
    userId,
    query: parsed.data,
    count: ranked.length,
  });

  return NextResponse.json({
    filtersApplied: parsed.data,
    count: ranked.length,
    listings: ranked,
  });
}
