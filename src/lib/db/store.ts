import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { DailyMetrics, PersistedData } from "@/lib/db/schema";

const dataDir = path.join(process.cwd(), "data");
const dataPath = path.join(dataDir, "metrics.json");

const defaultData: PersistedData = {
  cumulativeStartDate: new Date().toISOString(),
  cumulativeBaseUsd: 0,
  history: [],
  latest: null
};

export async function readPersistedData(): Promise<PersistedData> {
  try {
    const raw = await readFile(dataPath, "utf8");
    return JSON.parse(raw) as PersistedData;
  } catch {
    await mkdir(dataDir, { recursive: true });
    await writeFile(dataPath, JSON.stringify(defaultData, null, 2), "utf8");
    return defaultData;
  }
}

export async function writePersistedData(data: PersistedData): Promise<void> {
  await mkdir(dataDir, { recursive: true });
  await writeFile(dataPath, JSON.stringify(data, null, 2), "utf8");
}

export async function upsertLatestMetrics(metrics: DailyMetrics): Promise<PersistedData> {
  const existing = await readPersistedData();
  const next = {
    ...existing,
    latest: metrics,
    history: [...existing.history.slice(-89), metrics.snapshot]
  };
  await writePersistedData(next);
  return next;
}
