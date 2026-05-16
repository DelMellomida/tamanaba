import { readFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import type { ListingInput } from "../src/types";
import {
  getBandFromLookup,
  getBenchmarkVersion,
  matchQualityToConfidence,
} from "./benchmarkLookup";
import { locationIncludes, normalizeLocation } from "./locationNormalizer";
import {
  computeBuyoutPricePerSqm,
  computeListingPricePerSqm,
  computeRtoTotalCost,
  percentVsMid,
  suggestVerdict,
  summarizeComps,
} from "./priceCalculator";
import type { CompSummary, GroundingPacket, UserComparable } from "./groundingTypes";

const __dirname = dirname(fileURLToPath(import.meta.url));

function loadBspNote(region: string): string | undefined {
  if (region !== "NCR" && !normalizeLocation(region).includes("metro")) {
    return undefined;
  }
  try {
    const data = JSON.parse(
      readFileSync(join(__dirname, "..", "data", "macro", "bsp-ncr-index.json"), "utf-8"),
    ) as { period: string; yearOnYearPercentChange: number; note: string };
    return `BSP NCR residential prices rose ~${data.yearOnYearPercentChange}% YoY (${data.period}). ${data.note}`;
  } catch {
    return undefined;
  }
}

function evaluateRtoExcessive(
  listing: ListingInput,
  buyoutPerSqm: number,
  saleBenchmarkMid?: number,
): boolean {
  const rto = computeRtoTotalCost(listing);
  if (!rto) return false;

  if (saleBenchmarkMid && buyoutPerSqm > saleBenchmarkMid * 1.15) {
    return true;
  }

  const impliedPurchase = listing.buyoutPrice ?? 0;
  if (impliedPurchase > 0 && rto.total > impliedPurchase * 1.35) {
    return true;
  }

  return false;
}

export function buildGroundingPacket(
  listing: ListingInput,
  options?: {
    searchEvidence?: string[];
    comparables?: UserComparable[];
  },
): GroundingPacket {
  const intent = listing.listingIntent ?? "buy";
  const lookupResult = getBandFromLookup(
    listing.location,
    intent,
    listing.propertyType,
  );

  if (!lookupResult) {
    throw new Error(
      "No benchmark data available for this location and property type.",
    );
  }

  const { lookup, benchmark } = lookupResult;
  const listingPricePerSqm = computeListingPricePerSqm(listing);
  const pctVsMid = percentVsMid(listingPricePerSqm, benchmark.mid);

  let buyoutPricePerSqm: number | undefined;
  let rtoTotalCostEstimate: number | undefined;
  let rtoTotalCostExcessive = false;

  if (intent === "rent_to_own") {
    buyoutPricePerSqm = computeBuyoutPricePerSqm(listing);
    const rto = computeRtoTotalCost(listing);
    if (rto) {
      rtoTotalCostEstimate = rto.total;
      rtoTotalCostExcessive = evaluateRtoExcessive(
        listing,
        rto.buyoutPerSqm,
        benchmark.unit === "per sqm per month" ? undefined : benchmark.mid,
      );
    }
    if (buyoutPricePerSqm && lookup.record.region === "NCR") {
      const saleLookup = getBandFromLookup(listing.location, "buy", listing.propertyType);
      if (saleLookup) {
        rtoTotalCostExcessive = evaluateRtoExcessive(
          listing,
          buyoutPricePerSqm,
          saleLookup.benchmark.mid,
        );
      }
    }
  }

  const comps = options?.comparables?.filter(
    (c) => c.price > 0 && c.floorArea > 0,
  );
  let compSummary: CompSummary | undefined;
  if (comps?.length) {
    const summary = summarizeComps(comps);
    if (summary) {
      compSummary = {
        count: summary.items.length,
        medianPerSqm: summary.medianPerSqm,
        unit: benchmark.unit,
        items: summary.items,
      };
    }
  }

  const searchEvidence = options?.searchEvidence;
  let dataMode: GroundingPacket["dataMode"] = "curated";
  if (searchEvidence?.length) {
    dataMode = "curated+search";
  } else if (compSummary) {
    dataMode = "curated+comps";
  }
  if (searchEvidence?.length && compSummary) {
    dataMode = "curated+search";
  }

  const sources = [...lookup.record.sources];
  if (compSummary) {
    sources.push(`User-provided comparables (n=${compSummary.count})`);
  }
  if (searchEvidence?.length) {
    sources.push("Supplementary web search snippets (illustrative)");
  }

  const normalized = normalizeLocation(listing.location);
  const bspMacroNote =
    lookup.record.region === "NCR" || locationIncludes(normalized, "metro manila")
      ? loadBspNote("NCR")
      : undefined;

  const suggestedVerdict = suggestVerdict(pctVsMid, rtoTotalCostExcessive);

  return {
    benchmark,
    listingPricePerSqm,
    percentVsMid: Math.round(pctVsMid * 10) / 10,
    matchQuality: lookup.matchQuality,
    benchmarkVersion: getBenchmarkVersion(),
    matchedAreaId: lookup.record.id,
    matchedLabel: lookup.matchedLabel,
    sources,
    suggestedVerdict,
    minConfidence: matchQualityToConfidence(lookup.matchQuality),
    buyoutPricePerSqm,
    rtoTotalCostEstimate,
    rtoTotalCostExcessive,
    compSummary,
    searchEvidence,
    dataMode,
    bspMacroNote,
  };
}
