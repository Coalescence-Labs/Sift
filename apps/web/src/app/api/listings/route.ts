import { queryToFilters, InMemoryMastraStore, rankWithMemory } from "@sift/ai";
import { filterListings, listingQuerySchema, rankListings } from "@sift/core";
import { sfMockListings } from "@sift/data";
import { incrementMetric, logInfo } from "@sift/observability";
import { NextRequest, NextResponse } from "next/server";

const memoryStore = new InMemoryMastraStore();

export async function GET(request: NextRequest): Promise<NextResponse> {
  const params = request.nextUrl.searchParams;
  const userId = params.get("userId") ?? "guest";
  const freeText = params.get("q") ?? "";
  const nlp = queryToFilters(freeText);

  const parsed = listingQuerySchema.safeParse({
    q: freeText || undefined,
    minPrice: params.get("minPrice") ?? nlp.minPrice,
    maxPrice: params.get("maxPrice") ?? nlp.maxPrice,
    minBeds: params.get("minBeds") ?? nlp.minBeds,
    maxBeds: params.get("maxBeds"),
    minBaths: params.get("minBaths") ?? nlp.minBaths,
    maxBaths: params.get("maxBaths"),
    minSqft: params.get("minSqft"),
    maxSqft: params.get("maxSqft"),
    laundryOption: params.get("laundryOption"),
    flooringType: params.get("flooringType") ?? nlp.flooringType,
    lightingLevel: params.get("lightingLevel") ?? nlp.lightingLevel,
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
