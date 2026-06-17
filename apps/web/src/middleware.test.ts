import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { createRateLimiter } from "@sift/observability";
import { getClientIp } from "@/lib/apiHelpers";

describe("api rate limiting", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("extracts client IP from forwarded header", () => {
    const request = new NextRequest("http://localhost/api/listings", {
      headers: { "x-forwarded-for": "203.0.113.1, 10.0.0.1" },
    });
    expect(getClientIp(request)).toBe("203.0.113.1");
  });

  it("blocks burst traffic per IP", () => {
    const limiter = createRateLimiter({ windowMs: 60_000, maxRequests: 2 });
    const ip = "198.51.100.9";

    expect(limiter.check(ip).allowed).toBe(true);
    expect(limiter.check(ip).allowed).toBe(true);
    expect(limiter.check(ip).allowed).toBe(false);
  });
});
