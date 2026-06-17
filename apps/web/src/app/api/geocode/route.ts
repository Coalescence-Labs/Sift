import { NextRequest, NextResponse } from "next/server";
import { geocodeWithGoogleMaps } from "@/lib/locationOrigin";

export async function GET(request: NextRequest): Promise<NextResponse> {
  const query = request.nextUrl.searchParams.get("q")?.trim();
  if (!query) {
    return NextResponse.json({ error: "Missing q parameter" }, { status: 400 });
  }

  const coordinates = await geocodeWithGoogleMaps(query);
  if (!coordinates) {
    return NextResponse.json(
      { error: "Unable to geocode location", geocodingAvailable: Boolean(process.env.GOOGLE_MAPS_API_KEY) },
      { status: 404 },
    );
  }

  return NextResponse.json({ query, coordinates });
}
