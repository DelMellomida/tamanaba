import type { AnalysisResult, ListingInput } from "../src/types";
import { getDisclaimer } from "../src/types";
import type { GroundingPacket } from "./groundingTypes";

const CONFIDENCE_RANK = { high: 3, medium: 2, low: 1 } as const;

function minConfidence(
  ai: "high" | "medium" | "low" | undefined,
  floor: "high" | "medium" | "low",
): "high" | "medium" | "low" {
  if (!ai) return floor;
  return CONFIDENCE_RANK[ai] <= CONFIDENCE_RANK[floor] ? ai : floor;
}

export function mergeGroundedAnalysis(
  aiRaw: Record<string, unknown>,
  packet: GroundingPacket,
  listing: ListingInput,
): AnalysisResult {
  const intent = listing.listingIntent ?? "buy";

  const verdict =
    (aiRaw.verdict as AnalysisResult["verdict"]) ?? packet.suggestedVerdict;

  return {
    verdict,
    verdictExplanation:
      typeof aiRaw.verdictExplanation === "string"
        ? aiRaw.verdictExplanation
        : "",
    listingPricePerSqm: packet.listingPricePerSqm,
    areaBenchmark: packet.benchmark,
    valuationFactors: Array.isArray(aiRaw.valuationFactors)
      ? (aiRaw.valuationFactors as AnalysisResult["valuationFactors"])
      : [],
    negotiationTips: Array.isArray(aiRaw.negotiationTips)
      ? (aiRaw.negotiationTips as string[])
      : [],
    redFlags: Array.isArray(aiRaw.redFlags)
      ? (aiRaw.redFlags as string[])
      : [],
    disclaimer:
      typeof aiRaw.disclaimer === "string"
        ? aiRaw.disclaimer
        : getDisclaimer(intent),
    confidenceLevel: minConfidence(
      aiRaw.confidenceLevel as "high" | "medium" | "low" | undefined,
      packet.minConfidence,
    ),
    grounding: {
      benchmarkVersion: packet.benchmarkVersion,
      matchQuality: packet.matchQuality,
      matchedAreaId: packet.matchedAreaId,
      matchedLabel: packet.matchedLabel,
      sources: packet.sources,
      percentVsMid: packet.percentVsMid,
      dataMode: packet.dataMode,
      suggestedVerdict: packet.suggestedVerdict,
      buyoutPricePerSqm: packet.buyoutPricePerSqm,
      rtoTotalCostEstimate: packet.rtoTotalCostEstimate,
      compSummary: packet.compSummary,
      searchUsed: Boolean(packet.searchEvidence?.length),
    },
  };
}
