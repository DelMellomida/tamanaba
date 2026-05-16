import type { AnalysisResult, ListingInput } from "../types";

const ANALYZE_TIMEOUT_MS = 30_000;

export async function analyzeListing(
  listing: ListingInput,
): Promise<AnalysisResult> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), ANALYZE_TIMEOUT_MS);

  try {
    const response = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(listing),
      signal: controller.signal,
    });

    const data = (await response.json()) as AnalysisResult & { error?: string };

    if (!response.ok) {
      throw new Error(data.error ?? "Something went wrong. Please try again.");
    }

    return data;
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      throw new Error(
        "Sinusuri pa rin — pero tumagal masyado. Check your connection and try again.",
      );
    }
    if (err instanceof Error) throw err;
    throw new Error("Something went wrong. Please try again.");
  } finally {
    clearTimeout(timeout);
  }
}
