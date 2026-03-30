"use client";

import { useEffect, useMemo, useState } from "react";
import type { DailyMetrics } from "@/lib/db/schema";

function usd(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 2
  }).format(value);
}

function confidenceColor(confidence: DailyMetrics["snapshot"]["confidence"]) {
  if (confidence === "high") return "text-emerald-400";
  if (confidence === "medium") return "text-amber-400";
  return "text-rose-400";
}

export function DashboardClient({ initialData }: { initialData: DailyMetrics }) {
  const [data, setData] = useState(initialData);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const res = await fetch("/api/metrics", { cache: "no-store" });
        if (!res.ok) throw new Error("Refresh failed");
        const json = (await res.json()) as DailyMetrics;
        setData(json);
        setError(null);
      } catch (e) {
        setError(String(e));
      }
    }, 60_000);
    return () => clearInterval(interval);
  }, []);

  const topSources = useMemo(() => data.sources.slice(0, 8), [data.sources]);

  return (
    <main className="mx-auto max-w-7xl p-6 md:p-10">
      <header className="mb-8 flex flex-col gap-3 border-b border-slate-700 pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">US Iran War Cost Tracker</h1>
          <p className="mt-2 text-sm text-slate-300">
            Estimated-only model. Updated every 24h, auto-polled every 60s for freshness.
          </p>
        </div>
        <div className="text-sm text-slate-300">
          <div>Last refresh: {new Date(data.refreshedAt).toLocaleString()}</div>
          <div className={confidenceColor(data.snapshot.confidence)}>
            Confidence: {data.snapshot.confidence.toUpperCase()}
          </div>
        </div>
      </header>

      {error && <p className="mb-4 rounded bg-rose-900/40 p-3 text-sm text-rose-300">{error}</p>}

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          ["Cumulative US Cost", usd(data.snapshot.cumulativeTotalUsd)],
          ["Equipment Cost (Today)", usd(data.snapshot.equipmentTotalUsd)],
          ["Operations Cost (Today)", usd(data.snapshot.operationsDailyUsd)],
          ["30 Day Ops Projection", usd(data.snapshot.delta30dUsd)]
        ].map(([label, value]) => (
          <article key={label} className="rounded-xl border border-slate-700 bg-slate-900/60 p-5">
            <p className="text-xs uppercase tracking-wider text-slate-400">{label}</p>
            <p className="mt-2 text-2xl font-semibold">{value}</p>
          </article>
        ))}
      </section>

      <section className="mt-8 grid gap-6 lg:grid-cols-2">
        <article className="rounded-xl border border-slate-700 bg-slate-900/60 p-5">
          <h2 className="text-lg font-medium">Equipment Loss Ledger</h2>
          <div className="mt-4 space-y-3">
            {data.equipmentLedger.map((item) => (
              <div key={item.id} className="rounded-md border border-slate-700 p-3">
                <div className="flex items-center justify-between">
                  <p className="font-medium">{item.equipmentType}</p>
                  <p className="text-sm text-slate-300">Qty: {item.quantity}</p>
                </div>
                <p className="mt-1 text-sm text-slate-300">
                  Unit: {usd(item.unitCostUsd)} | Total: {usd(item.estimatedCostUsd)}
                </p>
              </div>
            ))}
          </div>
        </article>

        <article className="rounded-xl border border-slate-700 bg-slate-900/60 p-5">
          <h2 className="text-lg font-medium">Operational Cost Stream</h2>
          <div className="mt-4 space-y-3">
            {data.operations.map((item) => (
              <div key={item.id} className="rounded-md border border-slate-700 p-3">
                <div className="flex items-center justify-between">
                  <p className="font-medium">{item.name}</p>
                  <p className="text-sm text-slate-300">x{item.multiplier.toFixed(2)}</p>
                </div>
                <p className="mt-1 text-sm text-slate-300">
                  Baseline: {usd(item.dailyCostUsd)} | Estimated: {usd(item.estimatedCostUsd)}
                </p>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="mt-8 rounded-xl border border-slate-700 bg-slate-900/60 p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-medium">Sources and Signals</h2>
          <a className="text-sm text-sky-300 underline" href="/methodology">
            View methodology
          </a>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {topSources.map((source) => (
            <a
              key={source.id}
              href={source.url}
              target="_blank"
              rel="noreferrer"
              className="rounded-md border border-slate-700 p-3 transition hover:border-slate-500"
            >
              <p className="text-xs uppercase tracking-wide text-slate-400">
                Tier {source.tier} | {source.kind}
              </p>
              <p className="mt-1 font-medium">{source.title}</p>
              <p className="mt-1 text-sm text-slate-300">{source.publisher}</p>
              <p className="mt-1 line-clamp-2 text-xs text-slate-400">{source.snippet}</p>
            </a>
          ))}
        </div>
      </section>
    </main>
  );
}
