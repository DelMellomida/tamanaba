import type {
  AreaBenchmark,
  BenchmarkUnit,
  ListingIntent,
  PropertyType,
  Verdict,
} from "../src/types";

export type MatchQuality = "exact" | "city" | "region" | "fallback";

export type DataMode = "curated" | "curated+comps" | "curated+search";

export interface UserComparable {
  price: number;
  floorArea: number;
  note?: string;
}

export interface BenchmarkBand {
  low: number;
  mid: number;
  high: number;
  unit: BenchmarkUnit;
}

export interface BenchmarkRecord {
  id: string;
  aliases: string[];
  city: string | null;
  region: string;
  label: string;
  intents: Partial<
    Record<
      ListingIntent,
      Partial<Record<string, BenchmarkBand>>
    >
  >;
  sources: string[];
  recordConfidence?: "high" | "medium" | "low";
}

export interface LookupResult {
  record: BenchmarkRecord;
  matchQuality: MatchQuality;
  matchedLabel: string;
}

export interface CompSummary {
  count: number;
  medianPerSqm: number;
  unit: BenchmarkUnit;
  items: { perSqm: number; note?: string }[];
}

export interface GroundingPacket {
  benchmark: AreaBenchmark;
  listingPricePerSqm: number;
  percentVsMid: number;
  matchQuality: MatchQuality;
  benchmarkVersion: string;
  matchedAreaId: string;
  matchedLabel: string;
  sources: string[];
  suggestedVerdict: Verdict;
  minConfidence: "high" | "medium" | "low";
  buyoutPricePerSqm?: number;
  rtoTotalCostEstimate?: number;
  rtoTotalCostExcessive?: boolean;
  compSummary?: CompSummary;
  searchEvidence?: string[];
  dataMode: DataMode;
  bspMacroNote?: string;
}

export function propertyTypeToKey(propertyType: PropertyType): string {
  switch (propertyType) {
    case "Condo":
      return "condo";
    case "House & Lot":
      return "house_lot";
    case "Townhouse":
      return "townhouse";
    case "Lot Only":
      return "lot";
  }
}
