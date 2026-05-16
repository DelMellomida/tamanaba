import type { ListingInput } from "../src/types";
import type { Verdict } from "../src/types";
import type { UserComparable } from "./groundingTypes";

export function computeListingPricePerSqm(listing: ListingInput): number {
  const intent = listing.listingIntent ?? "buy";
  const sqm = listing.floorArea;

  if (intent === "buy") {
    return (listing.totalPrice ?? 0) / sqm;
  }
  return (listing.monthlyRent ?? 0) / sqm;
}

export function computeBuyoutPricePerSqm(listing: ListingInput): number | undefined {
  if (listing.listingIntent !== "rent_to_own" || !listing.buyoutPrice) {
    return undefined;
  }
  return listing.buyoutPrice / listing.floorArea;
}

export function computeRtoTotalCost(listing: ListingInput): {
  total: number;
  excessive: boolean;
  buyoutPerSqm: number;
} | null {
  if (listing.listingIntent !== "rent_to_own") return null;

  const rent = listing.monthlyRent ?? 0;
  const years = listing.contractTermYears ?? 0;
  const option = listing.optionFee ?? 0;
  const buyout = listing.buyoutPrice ?? 0;
  const total = rent * 12 * years + option + buyout;
  const buyoutPerSqm = buyout / listing.floorArea;

  return {
    total,
    buyoutPerSqm,
    excessive: false,
  };
}

export function percentVsMid(listingPerSqm: number, mid: number): number {
  if (mid <= 0) return 0;
  return ((listingPerSqm - mid) / mid) * 100;
}

export function suggestVerdict(
  percentVsMidValue: number,
  rtoExcessive?: boolean,
): Verdict {
  if (rtoExcessive || percentVsMidValue > 25) return "Red Flag";
  if (percentVsMidValue > 10) return "Overpriced";
  if (percentVsMidValue < -10) return "Sulit";
  return "Fair";
}

export function summarizeComps(
  comps: UserComparable[],
): { medianPerSqm: number; items: { perSqm: number; note?: string }[] } | null {
  if (!comps.length) return null;

  const items = comps
    .filter((c) => c.price > 0 && c.floorArea > 0)
    .map((c) => ({
      perSqm: c.price / c.floorArea,
      note: c.note,
    }));

  if (!items.length) return null;

  const sorted = [...items].sort((a, b) => a.perSqm - b.perSqm);
  const mid = Math.floor(sorted.length / 2);
  const medianPerSqm =
    sorted.length % 2 === 0
      ? (sorted[mid - 1].perSqm + sorted[mid].perSqm) / 2
      : sorted[mid].perSqm;

  return { medianPerSqm, items };
}

export function isMonthlyIntent(listing: ListingInput): boolean {
  return listing.listingIntent === "rent" || listing.listingIntent === "rent_to_own";
}
