import type { BenchmarkUnit } from "../types";

export function formatPeso(amount: number): string {
  return `₱${Math.round(amount).toLocaleString("en-PH")}`;
}

function unitSuffix(unit: BenchmarkUnit): string {
  switch (unit) {
    case "per sqm per month":
      return "/sqm/month";
    case "per month":
      return "/month";
    default:
      return "/sqm";
  }
}

export function formatRate(amount: number, unit: BenchmarkUnit = "per sqm"): string {
  const suffix = unitSuffix(unit);

  if (unit === "per month") {
    return `${formatPeso(amount)}${suffix}`;
  }

  if (amount >= 1_000_000) {
    return `₱${(amount / 1_000_000).toFixed(2)}M${suffix}`;
  }
  if (amount >= 1_000) {
    return `₱${Math.round(amount / 1_000)}K${suffix}`;
  }
  return `${formatPeso(amount)}${suffix}`;
}

/** @deprecated Use formatRate(amount, unit) */
export function formatPesoPerSqm(amount: number): string {
  return formatRate(amount, "per sqm");
}

export function comparisonHeading(unit: BenchmarkUnit): string {
  switch (unit) {
    case "per sqm per month":
      return "Monthly rent per sqm — your listing vs. area benchmark";
    case "per month":
      return "Monthly rent — your listing vs. area benchmark";
    default:
      return "Price per sqm — your listing vs. area benchmark";
  }
}
