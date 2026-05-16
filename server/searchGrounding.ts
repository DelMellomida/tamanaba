import { GoogleGenerativeAI } from "@google/generative-ai";
import type { ListingInput } from "../src/types";

const MAX_SNIPPETS = 4;

function buildSearchQuery(listing: ListingInput): string {
  const intent = listing.listingIntent ?? "buy";
  const type = listing.propertyType;
  const loc = listing.location;
  if (intent === "rent" || intent === "rent_to_own") {
    return `${type} rent ${loc} Philippines price per month 2025 site:lamudi.com.ph OR site:property24.com.ph`;
  }
  return `${type} for sale ${loc} Philippines price per sqm 2025 site:lamudi.com.ph OR site:property24.com.ph`;
}

/**
 * Optional supplementary search snippets. Failures return [] — curated benchmarks stay authoritative.
 */
export async function fetchSearchEvidence(
  apiKey: string,
  listing: ListingInput,
  modelName = "gemini-2.0-flash",
): Promise<string[]> {
  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: modelName,
      tools: [{ googleSearch: {} } as never],
    });

    const query = buildSearchQuery(listing);
    const result = await model.generateContent(
      `Search for recent Philippine property listing price context. Query: ${query}\n\nReturn a brief bullet list (max ${MAX_SNIPPETS} bullets) of price ranges or trends you find. Do not invent specific listing IDs. If nothing useful, return "No useful results."`,
    );

    const text = result.response.text()?.trim();
    if (!text || text.toLowerCase().includes("no useful results")) {
      return [];
    }

    const bullets = text
      .split(/\n+/)
      .map((line) => line.replace(/^[-*•]\s*/, "").trim())
      .filter((line) => line.length > 20);

    return bullets.slice(0, MAX_SNIPPETS);
  } catch {
    return [];
  }
}
