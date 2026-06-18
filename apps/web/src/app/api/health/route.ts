import { checkDbConnection } from "@sift/db";
import { createListingsProvider } from "@sift/data";
import { NextResponse } from "next/server";
import { initDb, isDbAvailable } from "@/lib/db";

export async function GET(): Promise<NextResponse> {
  await initDb();
  const dbOk = isDbAvailable() && (await checkDbConnection());
  const provider = createListingsProvider();
  const adapters = provider.getAdapterIds();

  const status = dbOk ? "ok" : "degraded";
  const code = dbOk ? 200 : 503;

  return NextResponse.json(
    {
      status,
      version: "0.1.0",
      checks: {
        database: dbOk,
        adapters,
      },
    },
    { status: code },
  );
}
