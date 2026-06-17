import { findSimilarListings } from "@sift/core";
import { NextRequest, NextResponse } from "next/server";
import { getFallbackListings, getListingsFromProvider, getListingsRepo, initDb, isDbAvailable } from "@/lib/db";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, context: RouteContext): Promise<NextResponse> {
  await initDb();
  const { id } = await context.params;

  const listing = isDbAvailable()
    ? await getListingsRepo().findById(id)
    : getFallbackListings().find((item) => item.id === id);

  if (!listing) {
    return NextResponse.json({ error: "Listing not found" }, { status: 404 });
  }

  const all = isDbAvailable()
    ? await getListingsRepo().search({})
    : await getListingsFromProvider();

  const similar = findSimilarListings(listing, all);

  return NextResponse.json({
    listingId: id,
    count: similar.length,
    listings: similar,
  });
}
