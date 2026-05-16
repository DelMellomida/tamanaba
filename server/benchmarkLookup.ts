import { readFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import type { ListingIntent, PropertyType } from "../src/types";
import { locationIncludes, normalizeLocation } from "./locationNormalizer";
import type {
  BenchmarkBand,
  BenchmarkRecord,
  LookupResult,
  MatchQuality,
} from "./groundingTypes";
import { propertyTypeToKey } from "./groundingTypes";

const __dirname = dirname(fileURLToPath(import.meta.url));
const BENCHMARK_DIR = join(__dirname, "..", "data", "benchmarks");

interface RegionFile {
  records: BenchmarkRecord[];
}

let cache: {
  version: string;
  records: BenchmarkRecord[];
} | null = null;

function loadBenchmarkData(): { version: string; records: BenchmarkRecord[] } {
  if (cache) return cache;

  const manifest = JSON.parse(
    readFileSync(join(BENCHMARK_DIR, "manifest.json"), "utf-8"),
  ) as { version: string; files: string[] };

  const records: BenchmarkRecord[] = [];
  for (const file of manifest.files) {
    const data = JSON.parse(
      readFileSync(join(BENCHMARK_DIR, file), "utf-8"),
    ) as RegionFile;
    records.push(...data.records);
  }

  cache = { version: manifest.version, records };
  return cache;
}

export function getBenchmarkVersion(): string {
  return loadBenchmarkData().version;
}

function isCityAverageRecord(id: string): boolean {
  return id.endsWith("-city") || id.includes("-general") || id.includes("-wide");
}

function scoreAliasMatch(normalized: string, record: BenchmarkRecord): number {
  let best = 0;
  for (const alias of record.aliases) {
    const a = normalizeLocation(alias);
    if (a.length < 3) continue;
    if (locationIncludes(normalized, a)) {
      best = Math.max(best, a.length);
    }
  }
  return best;
}

function pickBand(
  record: BenchmarkRecord,
  intent: ListingIntent,
  propertyKey: string,
): BenchmarkBand | null {
  const intentBands = record.intents[intent];
  if (!intentBands) {
    if (intent === "rent_to_own") {
      return pickBand(record, "rent", propertyKey);
    }
    return null;
  }

  let band = intentBands[propertyKey];
  if (!band && intent === "rent_to_own") {
    band = record.intents.rent?.[propertyKey];
  }
  if (!band && propertyKey !== "condo") {
    band = intentBands.condo;
  }
  return band ?? null;
}

export function lookupBenchmark(
  location: string,
  intent: ListingIntent,
  propertyType: PropertyType,
): LookupResult | null {
  const { records } = loadBenchmarkData();
  const normalized = normalizeLocation(location);
  const propertyKey = propertyTypeToKey(propertyType);

  let bestRecord: BenchmarkRecord | null = null;
  let bestScore = 0;

  for (const record of records) {
    const score = scoreAliasMatch(normalized, record);
    if (score > bestScore) {
      bestScore = score;
      bestRecord = record;
    }
  }

  if (bestRecord && bestScore > 0) {
    const band = pickBand(bestRecord, intent, propertyKey);
    if (band) {
      return {
        record: bestRecord,
        matchQuality: isCityAverageRecord(bestRecord.id) ? "city" : "exact",
        matchedLabel: bestRecord.label,
      };
    }
  }

  for (const record of records) {
    if (!record.city) continue;
    const cityNorm = normalizeLocation(record.city);
    if (cityNorm && locationIncludes(normalized, cityNorm)) {
      const band = pickBand(record, intent, propertyKey);
      if (band) {
        return {
          record,
          matchQuality: isCityAverageRecord(record.id) ? "city" : "city",
          matchedLabel: record.label,
        };
      }
    }
  }

  const ncrHints = ["metro manila", "ncr", "national capital region"];
  const isNcr = ncrHints.some((h) => locationIncludes(normalized, h));

  if (isNcr) {
    const ncrFallback = records.find((r) => r.id === "ncr-wide-fallback");
    if (ncrFallback) {
      const band = pickBand(ncrFallback, intent, propertyKey);
      if (band) {
        return {
          record: ncrFallback,
          matchQuality: "region",
          matchedLabel: ncrFallback.label,
        };
      }
    }
  }

  const national = records.find((r) => r.id === "ph-national-fallback");
  if (national) {
    const band = pickBand(national, intent, propertyKey);
    if (band) {
      return {
        record: national,
        matchQuality: "fallback",
        matchedLabel: national.label,
      };
    }
  }

  return null;
}

export function matchQualityToConfidence(
  quality: MatchQuality,
): "high" | "medium" | "low" {
  switch (quality) {
    case "exact":
      return "high";
    case "city":
    case "region":
      return "medium";
    case "fallback":
      return "low";
  }
}

export function bandToAreaBenchmark(
  band: BenchmarkBand,
): import("../src/types").AreaBenchmark {
  return {
    low: band.low,
    mid: band.mid,
    high: band.high,
    currency: "PHP",
    unit: band.unit,
  };
}

export function getBandFromLookup(
  location: string,
  intent: ListingIntent,
  propertyType: PropertyType,
): { lookup: LookupResult; benchmark: import("../src/types").AreaBenchmark } | null {
  const lookup = lookupBenchmark(location, intent, propertyType);
  if (!lookup) return null;

  const propertyKey = propertyTypeToKey(propertyType);
  const band = pickBand(lookup.record, intent, propertyKey);
  if (!band) return null;

  return {
    lookup,
    benchmark: bandToAreaBenchmark(band),
  };
}
