import type { GroundingMeta } from "../types";

const MATCH_LABELS: Record<GroundingMeta["matchQuality"], string> = {
  exact: "Exact area match",
  city: "City-level match",
  region: "Regional average (NCR)",
  fallback: "Limited data — national fallback",
};

export function GroundingBadge({ grounding }: { grounding: GroundingMeta }) {
  return (
    <section className="rounded-lg border border-teal-900/25 bg-teal-900/5 px-4 py-3 text-sm">
      <p className="font-semibold text-teal-900">
        Benchmark: Curated PH data (v{grounding.benchmarkVersion})
      </p>
      <p className="mt-1 text-slate-700">
        {MATCH_LABELS[grounding.matchQuality]} — {grounding.matchedLabel}
      </p>
      <p className="mt-1 text-xs text-slate-500">
        Your listing is {grounding.percentVsMid > 0 ? "+" : ""}
        {grounding.percentVsMid.toFixed(1)}% vs area midpoint · Mode:{" "}
        {grounding.dataMode.replace("+", " + ")}
        {grounding.searchUsed ? " · Web search snippets used" : ""}
      </p>
      {grounding.sources.length > 0 && (
        <ul className="mt-2 list-inside list-disc text-xs text-slate-500">
          {grounding.sources.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
