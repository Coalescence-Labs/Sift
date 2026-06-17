import { createListingsProvider, processIncomingListings, toApiListings } from "@sift/data";
import { DbListingsRepository, ensureDb } from "@sift/db";
import { incrementMetric, logInfo, logError } from "@sift/observability";

const provider = createListingsProvider();
const listingsRepo = new DbListingsRepository();

async function runSync(): Promise<void> {
  await ensureDb();
  incrementMetric("ingestion.run");
  logInfo("worker.sync.started", { adapters: provider.getAdapterIds() });

  const ctx = { requestId: crypto.randomUUID(), nowIso: new Date().toISOString() };
  const results = await provider.syncAll(ctx);

  let totalUpserts = 0;

  for (const result of results) {
    const apiListings = toApiListings(result.upserts);
    const ingested = processIncomingListings(apiListings, { defaultSource: "sync" });

    if (ingested.accepted.length > 0) {
      await listingsRepo.upsertMany(ingested.accepted);
      totalUpserts += ingested.accepted.length;
    }

    logInfo("worker.sync.adapter_complete", {
      upserts: result.upserts.length,
      accepted: ingested.accepted.length,
      rejected: ingested.rejected.length,
      deletes: result.deletes.length,
      latencyMs: result.sourceLatencyMs,
    });
  }

  logInfo("worker.sync.completed", { adapterCount: results.length, totalUpserts });
}

void runSync().catch((err) => {
  logError("worker.sync.failed", { error: String(err) });
  process.exit(1);
});
