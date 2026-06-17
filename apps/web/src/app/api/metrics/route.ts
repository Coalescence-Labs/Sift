import {
  getAllMetrics,
  getRequestDurationStats,
  getUptimeSeconds,
  logInfo,
  startTimer,
} from "@sift/observability";
import { NextResponse } from "next/server";
import { applyTimingHeaders } from "@/lib/apiHelpers";

export async function GET(): Promise<NextResponse> {
  const end = startTimer();
  const requestStats = getRequestDurationStats();

  const payload = {
    uptimeSeconds: getUptimeSeconds(),
    counters: getAllMetrics(),
    requestTimings: {
      sampleCount: requestStats.count,
      p50Ms: requestStats.p50Ms,
      p95Ms: requestStats.p95Ms,
    },
  };

  logInfo("api.metrics.read", { counterKeys: Object.keys(payload.counters).length });

  const response = NextResponse.json(payload);
  response.headers.set("Cache-Control", "no-store");
  return applyTimingHeaders(response, "api.metrics", end());
}
