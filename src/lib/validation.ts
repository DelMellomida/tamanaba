import type { ListingInput, ListingIntent } from "../types";

export function validateListing(listing: ListingInput): string | null {
  if (!listing.location?.trim()) {
    return "Location is required.";
  }
  if (!listing.propertyType?.trim()) {
    return "Property type is required.";
  }
  if (!listing.floorArea || listing.floorArea <= 0) {
    return "Floor area is required.";
  }

  const intent = listing.listingIntent ?? "buy";

  switch (intent) {
    case "buy":
      if (!listing.totalPrice || listing.totalPrice <= 0) {
        return "Total price is required for buy listings.";
      }
      break;
    case "rent":
      if (!listing.monthlyRent || listing.monthlyRent <= 0) {
        return "Monthly rent is required for rent listings.";
      }
      break;
    case "rent_to_own":
      if (!listing.monthlyRent || listing.monthlyRent <= 0) {
        return "Monthly rent is required for rent-to-own listings.";
      }
      if (!listing.buyoutPrice || listing.buyoutPrice <= 0) {
        return "Buyout price is required for rent-to-own listings.";
      }
      if (listing.optionFee === undefined || listing.optionFee < 0) {
        return "Option fee is required for rent-to-own listings.";
      }
      if (!listing.contractTermYears || listing.contractTermYears <= 0) {
        return "Contract term (years) is required for rent-to-own listings.";
      }
      break;
    default:
      return "Invalid listing intent.";
  }

  return null;
}

export function isListingValid(listing: ListingInput): boolean {
  return validateListing(listing) === null;
}

export function clearIntentFields(
  listing: ListingInput,
  newIntent: ListingIntent,
): ListingInput {
  const base: ListingInput = {
    ...listing,
    listingIntent: newIntent,
    totalPrice: undefined,
    monthlyRent: undefined,
    buyoutPrice: undefined,
    optionFee: undefined,
    contractTermYears: undefined,
    advanceDepositMonths: undefined,
  };

  if (newIntent === "buy") {
    return { ...base, totalPrice: 0 };
  }
  if (newIntent === "rent") {
    return { ...base, monthlyRent: 0 };
  }
  return {
    ...base,
    monthlyRent: 0,
    buyoutPrice: 0,
    optionFee: 0,
    contractTermYears: 0,
  };
}
