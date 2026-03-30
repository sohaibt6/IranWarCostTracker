import { buildDailyMetrics } from "@/lib/estimation/costModel";
import { readPersistedData, upsertLatestMetrics } from "@/lib/db/store";
import { buildObservedSignalsFromSources, ingestSources } from "@/lib/ingest/sources";

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

export async function refreshMetrics(force = false) {
  const existing = await readPersistedData();
  const refreshedAt = existing.latest?.refreshedAt
    ? new Date(existing.latest.refreshedAt).getTime()
    : 0;

  if (!force && Date.now() - refreshedAt < ONE_DAY_MS && existing.latest) {
    return existing.latest;
  }

  let lastError: unknown = null;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const sources = await ingestSources();
      const observed = buildObservedSignalsFromSources(sources);
      const computed = buildDailyMetrics(
        sources,
        observed,
        existing.latest?.snapshot.cumulativeTotalUsd ?? existing.cumulativeBaseUsd
      );
      const metrics = { ...computed, refreshedAt: new Date().toISOString() };
      await upsertLatestMetrics(metrics);
      return metrics;
    } catch (error) {
      lastError = error;
      await new Promise((resolve) => setTimeout(resolve, attempt * 600));
    }
  }

  if (existing.latest) return existing.latest;
  throw new Error(`Unable to refresh metrics: ${String(lastError)}`);
}
