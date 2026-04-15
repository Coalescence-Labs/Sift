import { queryToFilters, InMemoryMastraStore, rankWithMemory } from "@sift/ai";
import {
  filterListings,
  listingQuerySchema,
  rankListings,
  sortListingsByMode,
  validateLocationQueryWithTiming,
} from "@sift/core";
import { MockAdapter, ListingsProvider } from "@sift/data";
import { incrementMetric, logInfo } from "@sift/observability";
import { NextRequest, NextResponse } from "next/server";
import { geocodeWithGoogleMaps, guessOriginFromListings } from "@/lib/locationOrigin";

const memoryStore = new InMemoryMastraStore();
const provider = new ListingsProvider([new MockAdapter()]);
const DEFAULT_ORIGIN = { latitude: 37.7749, longitude: -122.4194 };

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
    sort: getOptionalParam(params, "sort"),
    originLat: getOptionalParam(params, "originLat"),
    originLng: getOptionalParam(params, "originLng"),
    originQuery: getOptionalParam(params, "originQuery"),
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid query parameters", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  incrementMetric("api.listings.request");

  const ctx = { requestId: crypto.randomUUID(), nowIso: new Date().toISOString(), userId };
  const listings = await provider.getListingsForApi(
    {
      q: parsed.data.q,
      minPrice: parsed.data.minPrice,
      maxPrice: parsed.data.maxPrice,
      minBeds: parsed.data.minBeds,
      minBaths: parsed.data.minBaths,
      minSqft: parsed.data.minSqft,
      maxSqft: parsed.data.maxSqft,
      laundryOption: parsed.data.laundryOption,
    },
    ctx,
  );

  const memory = await memoryStore.get(userId);
  const filtered = filterListings(listings, parsed.data);
  const ranked = rankWithMemory(rankListings(filtered), memory);
  const sortMode = parsed.data.sort;
  let origin = undefined as { latitude: number; longitude: number } | undefined;

  if (sortMode === "distance") {
    if (parsed.data.originLat !== undefined && parsed.data.originLng !== undefined) {
      origin = { latitude: parsed.data.originLat, longitude: parsed.data.originLng };
    } else if (parsed.data.originQuery) {
      const validation = validateLocationQueryWithTiming(parsed.data.originQuery, 150);
      if (!validation.ok) {
        return NextResponse.json(
          {
            error: "Invalid distance location input",
            details: { originQuery: validation.error, validationMs: validation.elapsedMs },
          },
          { status: 400 },
        );
      }

      origin =
        guessOriginFromListings(validation.normalized, listings) ??
        (await geocodeWithGoogleMaps(validation.normalized)) ??
        DEFAULT_ORIGIN;
    } else {
      origin = DEFAULT_ORIGIN;
    }
  }

  const ordered =
    sortMode === "recommended" ? ranked : sortListingsByMode(ranked, sortMode, origin);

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
    count: ordered.length,
    sort: sortMode,
    adapters: provider.getAdapterIds(),
  });

  return NextResponse.json({
    filtersApplied: parsed.data,
    count: ordered.length,
    listings: ordered,
  });
}
