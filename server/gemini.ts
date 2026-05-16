import { GoogleGenerativeAI } from "@google/generative-ai";
import { buildAnalysisPrompt } from "./prompt";
import type { GroundingPacket } from "./groundingTypes";
import type { ListingInput } from "../src/types";

const DEFAULT_MODEL = "gemini-2.0-flash";

export async function runGeminiAnalysis(
  apiKey: string,
  listing: ListingInput,
  packet: GroundingPacket,
  modelName = DEFAULT_MODEL,
): Promise<Record<string, unknown>> {
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: modelName,
    generationConfig: {
      responseMimeType: "application/json",
      temperature: 0.3,
      maxOutputTokens: 2048,
    },
  });

  const result = await model.generateContent(
    buildAnalysisPrompt(listing, packet),
  );
  const text = result.response.text();

  if (!text?.trim()) {
    throw new Error("No text response from Gemini.");
  }

  try {
    return JSON.parse(text) as Record<string, unknown>;
  } catch {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("Could not parse analysis JSON from Gemini response.");
    }
    return JSON.parse(jsonMatch[0]) as Record<string, unknown>;
  }
}
