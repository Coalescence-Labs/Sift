import type { NextRequest, NextResponse } from "next/server";
import { recordRequestDuration } from "@sift/observability";

export function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip") ?? "unknown";
}

export function applyTimingHeaders(response: NextResponse, route: string, ms: number): NextResponse {
  recordRequestDuration(route, ms);
  response.headers.set("Server-Timing", `total;dur=${ms}`);
  response.headers.set("X-Response-Time", `${ms}ms`);
  return response;
}

export function listingsCacheControl(sort: string | undefined): string {
  if (!sort || sort === "recommended") {
    return "private, no-store";
  }
  return "private, max-age=15, stale-while-revalidate=30";
}

export const LISTING_DETAIL_CACHE_CONTROL = "public, max-age=60, stale-while-revalidate=120";

/** Browse search debounce — keeps URL updates smooth while typing (see browse/page.tsx). */
export const SEARCH_DEBOUNCE_MS = 300;
