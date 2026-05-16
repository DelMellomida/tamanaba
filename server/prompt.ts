import type { ListingInput } from "../src/types";
import { getDisclaimer } from "../src/types";
import type { GroundingPacket } from "./groundingTypes";

const NARRATIVE_SCHEMA = `{
  "verdict": "<Sulit | Fair | Overpriced | Red Flag — should align with suggestedVerdict unless strong reason>",
  "verdictExplanation": "<2-4 sentences citing EXACT benchmark numbers from GROUND TRUTH>",
  "valuationFactors": [
    { "factor": "<name>", "impact": "<positive | negative | neutral>", "explanation": "<brief>" }
  ],
  "negotiationTips": ["<tip 1>", "<tip 2>", "<tip 3>"],
  "redFlags": ["<flag or empty array>"],
  "confidenceLevel": "<high | medium | low — do not exceed maxConfidence>",
  "disclaimer": "<short disclaimer string>"
}`;

function formatListingBlock(listing: ListingInput): string {
  const optionalLines = [
    listing.floorLevel && `Floor level: ${listing.floorLevel}`,
    listing.buildingAge && `Building age: ${listing.buildingAge}`,
    listing.amenities && `Amenities: ${listing.amenities}`,
    listing.developerName && `Developer: ${listing.developerName}`,
    listing.furnishing && `Furnishing: ${listing.furnishing}`,
    listing.advanceDepositMonths &&
      `Advance + deposit: ${listing.advanceDepositMonths} months`,
  ]
    .filter(Boolean)
    .join("\n");

  const intent = listing.listingIntent ?? "buy";
  const priceLines: string[] = [];

  if (intent === "buy" && listing.totalPrice) {
    priceLines.push(`Total price: ₱${listing.totalPrice.toLocaleString("en-PH")}`);
  }
  if ((intent === "rent" || intent === "rent_to_own") && listing.monthlyRent) {
    priceLines.push(
      `Monthly rent: ₱${listing.monthlyRent.toLocaleString("en-PH")}/month`,
    );
  }
  if (intent === "rent_to_own") {
    if (listing.buyoutPrice) {
      priceLines.push(
        `Buyout: ₱${listing.buyoutPrice.toLocaleString("en-PH")}`,
      );
    }
    if (listing.optionFee !== undefined) {
      priceLines.push(`Option fee: ₱${listing.optionFee.toLocaleString("en-PH")}`);
    }
    if (listing.contractTermYears) {
      priceLines.push(`Contract term: ${listing.contractTermYears} years`);
    }
  }

  return `LISTING:
Location: ${listing.location}
Property type: ${listing.propertyType}
${priceLines.join("\n")}
Floor area: ${listing.floorArea} sqm
${optionalLines ? optionalLines + "\n" : ""}`;
}

function formatGroundTruth(packet: GroundingPacket): string {
  const b = packet.benchmark;
  const lines = [
    `matchedArea: ${packet.matchedLabel} (${packet.matchedAreaId})`,
    `matchQuality: ${packet.matchQuality}`,
    `benchmarkVersion: ${packet.benchmarkVersion}`,
    `listingPricePerSqm: ${packet.listingPricePerSqm}`,
    `areaBenchmark: low=${b.low}, mid=${b.mid}, high=${b.high}, unit=${b.unit}`,
    `percentVsMid: ${packet.percentVsMid}%`,
    `suggestedVerdict: ${packet.suggestedVerdict}`,
    `maxConfidence: ${packet.minConfidence}`,
    `sources: ${packet.sources.join("; ")}`,
  ];

  if (packet.buyoutPricePerSqm !== undefined) {
    lines.push(`buyoutPricePerSqm: ${packet.buyoutPricePerSqm}`);
  }
  if (packet.rtoTotalCostEstimate !== undefined) {
    lines.push(
      `rtoTotalCostEstimate: ₱${packet.rtoTotalCostEstimate.toLocaleString("en-PH")}`,
    );
    lines.push(`rtoTotalCostExcessive: ${packet.rtoTotalCostExcessive}`);
  }
  if (packet.compSummary) {
    lines.push(
      `userCompsMedianPerSqm: ${packet.compSummary.medianPerSqm} (${packet.compSummary.count} comps)`,
    );
    for (const item of packet.compSummary.items) {
      lines.push(`  - comp: ${item.perSqm}/sqm${item.note ? ` (${item.note})` : ""}`);
    }
  }
  if (packet.searchEvidence?.length) {
    lines.push("searchEvidence (illustrative only, do NOT replace benchmark):");
    for (const s of packet.searchEvidence) {
      lines.push(`  - ${s}`);
    }
  }
  if (packet.bspMacroNote) {
    lines.push(`bspMacroNote: ${packet.bspMacroNote}`);
  }

  return lines.join("\n");
}

export function buildAnalysisPrompt(
  listing: ListingInput,
  packet: GroundingPacket,
): string {
  const intent = listing.listingIntent ?? "buy";

  return `You are TamaNaBa?, a Philippine real estate analyst. Write narrative ONLY — all price benchmarks are pre-computed in GROUND TRUTH.

Return ONLY valid JSON (no markdown) matching:
${NARRATIVE_SCHEMA}

CRITICAL RULES:
- Do NOT output listingPricePerSqm or areaBenchmark in JSON (server adds them).
- Use EXACT low/mid/high from GROUND TRUTH in verdictExplanation.
- verdict should match suggestedVerdict unless user comps or red flags justify one step different (never more than one level).
- confidenceLevel must be <= maxConfidence (${packet.minConfidence}).
- valuationFactors: 3-6 items; at least one PH-specific (transit, flood, lease terms, RTO contract, Pag-IBIG, etc.).
- negotiationTips: exactly 3, tailored to intent ${intent}.
- redFlags: include RTO contract risks if rent_to_own; empty array if none.
- Never invent developer names, sold units, or listing URLs not provided.
- If user comps exist, cite them in explanation and weight heavily.
- If searchEvidence exists, use only for qualitative color — never override GROUND TRUTH numbers.
- disclaimer: "${getDisclaimer(intent)}"

GROUND TRUTH:
${formatGroundTruth(packet)}

${formatListingBlock(listing)}`;
}
