import {
  getRequestDurationStats,
  getUptimeSeconds,
  logInfo,
  startTimer,
} from "@sift/observability";
import { checkDbConnection } from "@sift/db";
import { createListingsProvider } from "@sift/data";
import { NextResponse } from "next/server";
import { applyTimingHeaders } from "@/lib/apiHelpers";
import { initDb, isDbAvailable } from "@/lib/db";

const APP_VERSION = process.env.npm_package_version ?? "0.1.0";

export async function GET(): Promise<NextResponse> {
  const end = startTimer();
  const checkTimings: Record<string, number> = {};

  const dbStart = startTimer();
  await initDb();
  const dbOk = isDbAvailable() && (await checkDbConnection());
  checkTimings.databaseMs = dbStart();

  const adapterStart = startTimer();
  const provider = createListingsProvider();
  const adapters = provider.getAdapterIds();
  checkTimings.adaptersMs = adapterStart();

  const status = dbOk ? "ok" : "degraded";
  const code = dbOk ? 200 : 503;
  const requestStats = getRequestDurationStats();

  logInfo("api.health.check", {
    status,
    dbOk,
    adapterCount: adapters.length,
    checkTimings,
  });

  const response = NextResponse.json(
    {
      status,
      version: APP_VERSION,
      uptimeSeconds: getUptimeSeconds(),
      checks: {
        database: dbOk,
        adapters,
        timingsMs: checkTimings,
      },
      requestTimings: {
        sampleCount: requestStats.count,
        p50Ms: requestStats.p50Ms,
        p95Ms: requestStats.p95Ms,
      },
    },
    { status: code },
  );

  response.headers.set("Cache-Control", "no-store");
  return applyTimingHeaders(response, "api.health", end());
}
