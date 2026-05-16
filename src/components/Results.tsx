import { formatRate } from "../lib/format";
import type { AnalysisResult, ListingIntent } from "../types";
import { getDisclaimer } from "../types";
import { CompsTable } from "./CompsTable";
import { GroundingBadge } from "./GroundingBadge";
import { PriceComparison } from "./PriceComparison";
import { VerdictBadge } from "./VerdictBadge";

const IMPACT_STYLES = {
  positive: "border-emerald-200 bg-emerald-50 text-emerald-800",
  negative: "border-red-200 bg-red-50 text-red-800",
  neutral: "border-slate-200 bg-slate-50 text-slate-700",
} as const;

interface ResultsProps {
  result: AnalysisResult;
  listingIntent: ListingIntent;
  onCheckAnother: () => void;
}

function factorsHeading(intent: ListingIntent): string {
  switch (intent) {
    case "rent":
      return "What's driving this rent";
    case "rent_to_own":
      return "What's driving this rent-to-own deal";
    default:
      return "What's driving this price";
  }
}

export function Results({ result, listingIntent, onCheckAnother }: ResultsProps) {
  const unit = result.areaBenchmark.unit;
  const disclaimer = result.disclaimer || getDisclaimer(listingIntent);

  return (
    <article className="space-y-6">
      <header className="flex flex-col items-center gap-4 text-center">
        <VerdictBadge verdict={result.verdict} />
        <p className="max-w-2xl text-base leading-relaxed text-slate-700">
          {result.verdictExplanation}
        </p>
        {(result.confidenceLevel !== "high" ||
          result.grounding?.matchQuality === "fallback") && (
          <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
            Confidence: {result.confidenceLevel ?? "low"} —{" "}
            {result.grounding?.matchQuality === "fallback"
              ? "Limited benchmark coverage for this location."
              : "Verify with recent listings"}
            {listingIntent === "buy" ? " and a licensed appraiser" : " and your lease or contract"}.
          </p>
        )}
      </header>

      {result.grounding && <GroundingBadge grounding={result.grounding} />}

      <PriceComparison
        listingPricePerSqm={result.listingPricePerSqm}
        areaBenchmark={result.areaBenchmark}
        matchedLabel={result.grounding?.matchedLabel}
      />

      {result.grounding?.compSummary && (
        <CompsTable compSummary={result.grounding.compSummary} />
      )}

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-600">
          {factorsHeading(listingIntent)}
        </h2>
        <ul className="space-y-3">
          {result.valuationFactors.map((f) => (
            <li
              key={f.factor}
              className={`rounded-lg border px-4 py-3 ${IMPACT_STYLES[f.impact]}`}
            >
              <p className="font-semibold">{f.factor}</p>
              <p className="mt-1 text-sm opacity-90">{f.explanation}</p>
            </li>
          ))}
        </ul>
      </section>

      {result.redFlags.length > 0 && (
        <section className="rounded-xl border border-red-200 bg-red-50 p-5">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-red-800">
            Red flags to watch
          </h2>
          <ul className="list-inside list-disc space-y-1 text-sm text-red-900">
            {result.redFlags.map((flag) => (
              <li key={flag}>{flag}</li>
            ))}
          </ul>
        </section>
      )}

      <section className="rounded-xl border border-teal-900/20 bg-teal-900/5 p-5">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-teal-900">
          Negotiation tips
        </h2>
        <ol className="list-decimal space-y-3 pl-5 text-slate-800">
          {result.negotiationTips.map((tip, i) => (
            <li key={i} className="leading-relaxed">
              {tip}
            </li>
          ))}
        </ol>
        <p className="mt-4 text-xs text-slate-500">
          Your listing: {formatRate(result.listingPricePerSqm, unit)} vs. area
          benchmark {formatRate(result.areaBenchmark.low, unit)}–
          {formatRate(result.areaBenchmark.high, unit)}
        </p>
      </section>

      <aside className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-600">
        <p className="font-semibold text-slate-700">Disclaimer</p>
        <p className="mt-2">{disclaimer}</p>
        <p className="mt-2 text-slate-500">
          Benchmark bands come from curated Philippine market data in this app.
          Narrative is AI-generated. Verify with recent Lamudi, Property24, or
          on-ground comparables before deciding.
        </p>
      </aside>

      <button
        type="button"
        onClick={onCheckAnother}
        className="w-full rounded-lg border-2 border-teal-900 bg-white py-3 font-semibold text-teal-900 transition hover:bg-teal-900/5 focus:outline-none focus:ring-2 focus:ring-teal-900 focus:ring-offset-2 sm:w-auto sm:px-8"
      >
        Check another listing
      </button>
    </article>
  );
}
