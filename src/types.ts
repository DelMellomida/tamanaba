export type Verdict = "Sulit" | "Fair" | "Overpriced" | "Red Flag";

export type AppPhase = "input" | "loading" | "results";

export type ListingIntent = "buy" | "rent" | "rent_to_own";

export type PropertyType =
  | "Condo"
  | "House & Lot"
  | "Lot Only"
  | "Townhouse";

export type FurnishingStatus = "Bare" | "Semi-furnished" | "Fully furnished" | "";

export type BenchmarkUnit = "per sqm" | "per sqm per month" | "per month";

export type MatchQuality = "exact" | "city" | "region" | "fallback";

export type DataMode = "curated" | "curated+comps" | "curated+search";

export interface UserComparable {
  price: number;
  floorArea: number;
  note?: string;
}

export interface CompSummaryDisplay {
  count: number;
  medianPerSqm: number;
  unit: BenchmarkUnit;
  items: { perSqm: number; note?: string }[];
}

export interface GroundingMeta {
  benchmarkVersion: string;
  matchQuality: MatchQuality;
  matchedAreaId: string;
  matchedLabel: string;
  sources: string[];
  percentVsMid: number;
  dataMode: DataMode;
  suggestedVerdict: Verdict;
  buyoutPricePerSqm?: number;
  rtoTotalCostEstimate?: number;
  compSummary?: CompSummaryDisplay;
  searchUsed: boolean;
}

export interface ListingInput {
  listingIntent: ListingIntent;
  location: string;
  propertyType: PropertyType;
  floorArea: number;
  totalPrice?: number;
  monthlyRent?: number;
  buyoutPrice?: number;
  optionFee?: number;
  contractTermYears?: number;
  advanceDepositMonths?: string;
  floorLevel?: string;
  buildingAge?: string;
  amenities?: string;
  developerName?: string;
  furnishing?: FurnishingStatus;
  comparables?: UserComparable[];
}

export interface ValuationFactor {
  factor: string;
  impact: "positive" | "negative" | "neutral";
  explanation: string;
}

export interface AreaBenchmark {
  low: number;
  mid: number;
  high: number;
  currency: string;
  unit: BenchmarkUnit;
}

export interface AnalysisResult {
  verdict: Verdict;
  verdictExplanation: string;
  listingPricePerSqm: number;
  areaBenchmark: AreaBenchmark;
  valuationFactors: ValuationFactor[];
  negotiationTips: string[];
  redFlags: string[];
  disclaimer: string;
  confidenceLevel?: "high" | "medium" | "low";
  grounding?: GroundingMeta;
}

export const DISCLAIMERS: Record<ListingIntent, string> = {
  buy: "This is AI-generated analysis based on general market knowledge. It is not a professional appraisal and should not be used as the sole basis for any property purchase decision. Always consult a licensed real estate appraiser (PRC-accredited) for binding valuation.",
  rent: "This is AI-generated analysis based on general market knowledge. It is not legal advice and does not replace review of a signed lease agreement. Always verify terms, deposits, and inclusions with the landlord or a lawyer before signing.",
  rent_to_own:
    "This is AI-generated analysis based on general market knowledge. It is not legal advice. Rent-to-own and lease-option contracts vary widely in the Philippines — have any agreement reviewed by a lawyer before paying option fees or long-term rent.",
};

export function getDisclaimer(intent: ListingIntent): string {
  return DISCLAIMERS[intent];
}

/** @deprecated Use getDisclaimer(listingIntent) */
export const STATIC_DISCLAIMER = DISCLAIMERS.buy;

export const INTENT_LABELS: Record<ListingIntent, string> = {
  buy: "Buy / Own",
  rent: "Rent",
  rent_to_own: "Rent-to-own",
};
