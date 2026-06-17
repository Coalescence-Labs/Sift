import { createRateLimiter } from "@sift/observability";
import { NextRequest, NextResponse } from "next/server";
import { getClientIp } from "@/lib/apiHelpers";

const apiRateLimiter = createRateLimiter({
  windowMs: 60_000,
  maxRequests: 120,
});

const EXEMPT_PATHS = new Set(["/api/health", "/api/metrics"]);

export function middleware(request: NextRequest): NextResponse | undefined {
  const { pathname } = request.nextUrl;
  if (!pathname.startsWith("/api/") || EXEMPT_PATHS.has(pathname)) {
    return undefined;
  }

  const ip = getClientIp(request);
  const result = apiRateLimiter.check(ip);

  if (!result.allowed) {
    return NextResponse.json(
      { error: "Too many requests" },
      {
        status: 429,
        headers: {
          "Retry-After": String(Math.ceil(result.resetMs / 1000)),
          "X-RateLimit-Remaining": "0",
        },
      },
    );
  }

  const response = NextResponse.next();
  response.headers.set("X-RateLimit-Remaining", String(result.remaining));
  return response;
}

export const config = {
  matcher: "/api/:path*",
};
