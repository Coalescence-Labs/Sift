export type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  resetMs: number;
};

export type RateLimiter = {
  check: (key: string) => RateLimitResult;
  reset: () => void;
};

export function createRateLimiter(options: {
  windowMs: number;
  maxRequests: number;
}): RateLimiter {
  const buckets = new Map<string, number[]>();

  function check(key: string): RateLimitResult {
    const now = Date.now();
    const windowStart = now - options.windowMs;
    const timestamps = (buckets.get(key) ?? []).filter((t) => t > windowStart);

    if (timestamps.length >= options.maxRequests) {
      const oldest = timestamps[0] ?? now;
      return {
        allowed: false,
        remaining: 0,
        resetMs: Math.max(0, oldest + options.windowMs - now),
      };
    }

    timestamps.push(now);
    buckets.set(key, timestamps);

    return {
      allowed: true,
      remaining: options.maxRequests - timestamps.length,
      resetMs: 0,
    };
  }

  function reset(): void {
    buckets.clear();
  }

  return { check, reset };
}
