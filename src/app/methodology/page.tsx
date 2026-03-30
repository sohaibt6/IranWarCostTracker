export default function MethodologyPage() {
  return (
    <main className="mx-auto max-w-4xl p-6 md:p-10">
      <h1 className="text-3xl font-semibold">Methodology and Source Policy</h1>
      <p className="mt-4 text-slate-300">
        This dashboard presents estimated US war-cost metrics, not official audited totals. Figures are
        model-derived from publicly available signals and refreshed every 24 hours.
      </p>

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-medium">Cost model</h2>
        <p className="text-slate-300">
          Equipment costs are estimated from inferred quantity signals multiplied by configurable unit costs.
          Operational costs estimate daily burn rates for naval posture, air sorties, and intelligence/support.
        </p>
      </section>

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-medium">Confidence tiers</h2>
        <ul className="list-disc space-y-2 pl-5 text-slate-300">
          <li>Tier A: official/public institutional feeds and APIs (highest confidence).</li>
          <li>Tier B: encyclopedia and aggregator signals (medium confidence).</li>
          <li>Tier C: social signals including Iranian and global social channels (low confidence).</li>
        </ul>
      </section>

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-medium">Important limitations</h2>
        <ul className="list-disc space-y-2 pl-5 text-slate-300">
          <li>No single low-confidence source is used as sole support for high-impact totals.</li>
          <li>Source outages trigger retry/fallback behavior and may temporarily reduce confidence.</li>
          <li>Model assumptions should be reviewed regularly and adjusted as better data emerges.</li>
        </ul>
      </section>
    </main>
  );
}
