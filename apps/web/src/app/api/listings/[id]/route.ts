import { logInfo, startTimer } from "@sift/observability";
import { NextRequest, NextResponse } from "next/server";
import { applyTimingHeaders, LISTING_DETAIL_CACHE_CONTROL } from "@/lib/apiHelpers";
import { getListingsRepo, initDb, isDbAvailable, getFallbackListings } from "@/lib/db";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, context: RouteContext): Promise<NextResponse> {
  const end = startTimer();
  await initDb();
  const { id } = await context.params;

  if (isDbAvailable()) {
    const listing = await getListingsRepo().findById(id);
    if (!listing) {
      logInfo("api.listings.detail.not_found", { id });
      return applyTimingHeaders(
        NextResponse.json({ error: "Listing not found" }, { status: 404 }),
        "api.listings.detail",
        end(),
      );
    }
    const response = NextResponse.json({ listing });
    response.headers.set("Cache-Control", LISTING_DETAIL_CACHE_CONTROL);
    logInfo("api.listings.detail.response", { id, source: listing.source });
    return applyTimingHeaders(response, "api.listings.detail", end());
  }

  const listing = getFallbackListings().find((item) => item.id === id);
  if (!listing) {
    return applyTimingHeaders(
      NextResponse.json({ error: "Listing not found" }, { status: 404 }),
      "api.listings.detail",
      end(),
    );
  }
  const response = NextResponse.json({ listing });
  response.headers.set("Cache-Control", LISTING_DETAIL_CACHE_CONTROL);
  return applyTimingHeaders(response, "api.listings.detail", end());
}
