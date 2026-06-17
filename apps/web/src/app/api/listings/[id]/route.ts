import { NextRequest, NextResponse } from "next/server";
import { getListingsRepo, initDb, isDbAvailable, getFallbackListings } from "@/lib/db";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, context: RouteContext): Promise<NextResponse> {
  await initDb();
  const { id } = await context.params;

  if (isDbAvailable()) {
    const listing = await getListingsRepo().findById(id);
    if (!listing) {
      return NextResponse.json({ error: "Listing not found" }, { status: 404 });
    }
    return NextResponse.json({ listing });
  }

  const listing = getFallbackListings().find((item) => item.id === id);
  if (!listing) {
    return NextResponse.json({ error: "Listing not found" }, { status: 404 });
  }
  return NextResponse.json({ listing });
}
