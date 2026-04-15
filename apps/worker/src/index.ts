import { MockAdapter, ListingsProvider } from "@sift/data";
import { incrementMetric, logInfo } from "@sift/observability";

const provider = new ListingsProvider([new MockAdapter()]);

async function runSync(): Promise<void> {
  incrementMetric("ingestion.run");
  logInfo("worker.sync.started", { adapters: provider.getAdapterIds() });

  const ctx = { requestId: crypto.randomUUID(), nowIso: new Date().toISOString() };
  const results = await provider.syncAll(ctx);

  for (const result of results) {
    logInfo("worker.sync.adapter_complete", {
      upserts: result.upserts.length,
      deletes: result.deletes.length,
      latencyMs: result.sourceLatencyMs,
    });
  }

  logInfo("worker.sync.completed", { adapterCount: results.length });
}

void runSync();
