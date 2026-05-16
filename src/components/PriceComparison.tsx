import { comparisonHeading, formatRate } from "../lib/format";
import type { AreaBenchmark } from "../types";

interface PriceComparisonProps {
  listingPricePerSqm: number;
  areaBenchmark: AreaBenchmark;
  matchedLabel?: string;
}

export function PriceComparison({
  listingPricePerSqm,
  areaBenchmark,
  matchedLabel,
}: PriceComparisonProps) {
  const { low, mid, high, unit } = areaBenchmark;
  const maxBar = Math.max(listingPricePerSqm, high) * 1.1;
  const pct = (v: number) => `${Math.min(100, (v / maxBar) * 100)}%`;
  const fmt = (v: number) => formatRate(v, unit);

  return (
    <section
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
      aria-labelledby="price-comparison-heading"
    >
      <h2
        id="price-comparison-heading"
        className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-600"
      >
        {comparisonHeading(unit)}
      </h2>
      {matchedLabel ? (
        <p className="mb-3 text-xs text-slate-500">Area: {matchedLabel}</p>
      ) : null}

      <div className="space-y-4">
        <div>
          <div className="mb-1 flex justify-between text-sm">
            <span className="font-medium text-slate-800">Your listing</span>
            <span className="font-semibold text-teal-900">
              {fmt(listingPricePerSqm)}
            </span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-teal-900 transition-all"
              style={{ width: pct(listingPricePerSqm) }}
            />
          </div>
        </div>

        <div>
          <div className="mb-1 flex justify-between text-sm">
            <span className="font-medium text-slate-600">Area range (low)</span>
            <span className="text-slate-600">{fmt(low)}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-blue-300"
              style={{ width: pct(low) }}
            />
          </div>
        </div>

        <div>
          <div className="mb-1 flex justify-between text-sm">
            <span className="font-medium text-slate-600">Area midpoint</span>
            <span className="text-slate-600">{fmt(mid)}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-blue-500"
              style={{ width: pct(mid) }}
            />
          </div>
        </div>

        <div>
          <div className="mb-1 flex justify-between text-sm">
            <span className="font-medium text-slate-600">Area range (high)</span>
            <span className="text-slate-600">{fmt(high)}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-blue-700"
              style={{ width: pct(high) }}
            />
          </div>
        </div>
      </div>

      <p className="mt-4 text-xs text-slate-500">
        Benchmark bands from curated PH market data (not live transaction feeds).
        Verify with recent Lamudi or Property24 listings.
      </p>
    </section>
  );
}
