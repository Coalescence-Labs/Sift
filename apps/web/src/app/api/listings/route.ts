import { parseQuery, rankWithMemory, learnFromSearch, mergeQueryFilters } from "@sift/ai";
import {
  filterListings,
  listingQuerySchema,
  rankListings,
  sortListingsByMode,
  validateLocationQueryWithTiming,
} from "@sift/core";
import { incrementMetric, logInfo, startTimer } from "@sift/observability";
import { NextRequest, NextResponse } from "next/server";
import { applyTimingHeaders, listingsCacheControl } from "@/lib/apiHelpers";
import { geocodeWithGoogleMaps, guessOriginFromListings } from "@/lib/locationOrigin";
import { getListingsRepo, getMemoryStore, initDb, isDbAvailable, getListingsFromProvider } from "@/lib/db";
import { getOrCreateUserId } from "@/lib/session";

const DEFAULT_ORIGIN = { latitude: 37.7749, longitude: -122.4194 };

function getOptionalParam(params: URLSearchParams, key: string): string | undefined {
  const value = params.get(key);
  if (value === null || value.trim() === "") return undefined;
  return value;
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  const end = startTimer();
  const respond = (response: NextResponse) => applyTimingHeaders(response, "api.listings", end());

  await initDb();
  const params = request.nextUrl.searchParams;
  const userId = (await getUserIdFromRequest(request)) ?? (await getOrCreateUserId());
  const freeText = getOptionalParam(params, "q") ?? "";
  const parsedQuery = parseQuery(freeText);
  const nlp = parsedQuery.filters;

  const urlFilters = {
    q: freeText || undefined,
    minPrice: getOptionalParam(params, "minPrice"),
    maxPrice: getOptionalParam(params, "maxPrice"),
    minBeds: getOptionalParam(params, "minBeds"),
    maxBeds: getOptionalParam(params, "maxBeds"),
    minBaths: getOptionalParam(params, "minBaths"),
    maxBaths: getOptionalParam(params, "maxBaths"),
    minSqft: getOptionalParam(params, "minSqft"),
    maxSqft: getOptionalParam(params, "maxSqft"),
    laundryOption: getOptionalParam(params, "laundryOption"),
    flooringType: getOptionalParam(params, "flooringType"),
    lightingLevel: getOptionalParam(params, "lightingLevel"),
    sort: getOptionalParam(params, "sort"),
    originLat: getOptionalParam(params, "originLat"),
    originLng: getOptionalParam(params, "originLng"),
    originQuery: getOptionalParam(params, "originQuery"),
  };

  const mergedFilters = mergeQueryFilters(
    Object.fromEntries(
      Object.entries(urlFilters).filter(([, v]) => v !== undefined),
    ) as Record<string, string>,
    nlp as Record<string, string | number | undefined>,
  );

  const parsed = listingQuerySchema.safeParse(mergedFilters);

  if (!parsed.success) {
    logInfo("api.listings.invalid_query", { issues: parsed.error.flatten() });
    return respond(
      NextResponse.json(
        { error: "Invalid query parameters", details: parsed.error.flatten() },
        { status: 400 },
      ),
    );
  }

  incrementMetric("api.listings.request");

  const memoryStore = getMemoryStore();
  const excludeFlooring = (nlp as { excludeFlooringType?: string }).excludeFlooringType;

  const listings = isDbAvailable()
    ? await getListingsRepo().search({
        q: parsed.data.q,
        minPrice: parsed.data.minPrice,
        maxPrice: parsed.data.maxPrice,
        minBeds: parsed.data.minBeds,
        maxBeds: parsed.data.maxBeds,
        minBaths: parsed.data.minBaths,
        maxBaths: parsed.data.maxBaths,
        minSqft: parsed.data.minSqft,
        maxSqft: parsed.data.maxSqft,
        laundryOption: parsed.data.laundryOption,
        flooringType: parsed.data.flooringType,
        excludeFlooringType: excludeFlooring,
        lightingLevel: parsed.data.lightingLevel,
        neighborhoods: parsedQuery.neighborhoods.length ? parsedQuery.neighborhoods : undefined,
      })
    : await getListingsFromProvider();

  const memory = isDbAvailable() ? await memoryStore.get(userId) : null;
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
        return respond(
          NextResponse.json(
            {
              error: "Invalid distance location input",
              details: { originQuery: validation.error, validationMs: validation.elapsedMs },
            },
            { status: 400 },
          ),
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

  const updatedMemory = learnFromSearch(
    memory,
    userId,
    parsedQuery,
    freeText,
    parsed.data.maxPrice,
  );
  if (isDbAvailable()) {
    await memoryStore.upsert(updatedMemory);
  }

  const durationMs = end();
  logInfo("api.listings.response", {
    userId,
    query: parsed.data,
    count: ordered.length,
    sort: sortMode,
    durationMs,
  });

  const response = NextResponse.json({
    filtersApplied: parsed.data,
    parsedQuery: {
      neighborhoods: parsedQuery.neighborhoods,
      confidence: parsedQuery.confidence,
      unrecognizedTokens: parsedQuery.unrecognizedTokens,
      extractedFilters: parsedQuery.filters,
    },
    count: ordered.length,
    listings: ordered,
  });
  response.headers.set("Cache-Control", listingsCacheControl(sortMode));
  return applyTimingHeaders(response, "api.listings", durationMs);
}

async function getUserIdFromRequest(request: NextRequest): Promise<string | null> {
  const header = request.headers.get("cookie");
  if (!header) return null;
  const match = header.match(/sift_uid=([^;]+)/);
  return match?.[1] ?? null;
}
