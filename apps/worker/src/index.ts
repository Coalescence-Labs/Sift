import { sfMockListings } from "@sift/data";
import { incrementMetric, logInfo } from "@sift/observability";

async function ingestMockListings(): Promise<void> {
  incrementMetric("ingestion.run");
  logInfo("worker.ingestion.started", { source: "mock-open-data" });

  logInfo("worker.ingestion.completed", {
    source: "mock-open-data",
    count: sfMockListings.length,
  });
}

void ingestMockListings();
