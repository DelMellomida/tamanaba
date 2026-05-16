import { useCallback, useState } from "react";
import { Header } from "./components/Header";
import { InputForm } from "./components/InputForm";
import { LoadingState } from "./components/LoadingState";
import { Results } from "./components/Results";
import {
  SAMPLE_BUY,
  SAMPLE_RENT,
  SAMPLE_RENT_TO_OWN,
} from "./data/samples";
import { analyzeListing } from "./lib/api";
import type { AnalysisResult, AppPhase, ListingInput, ListingIntent } from "./types";

const EMPTY_LISTING: ListingInput = {
  listingIntent: "buy",
  location: "",
  propertyType: "Condo",
  totalPrice: 0,
  floorArea: 0,
  furnishing: "",
};

export default function App() {
  const [phase, setPhase] = useState<AppPhase>("input");
  const [listing, setListing] = useState<ListingInput>(EMPTY_LISTING);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = useCallback(async () => {
    setError(null);
    setPhase("loading");

    try {
      const analysis = await analyzeListing(listing);
      setResult(analysis);
      setPhase("results");
    } catch (err) {
      setPhase("input");
      setError(err instanceof Error ? err.message : "Analysis failed.");
    }
  }, [listing]);

  const handleLoadSample = useCallback((intent: ListingIntent) => {
    const samples = {
      buy: SAMPLE_BUY,
      rent: SAMPLE_RENT,
      rent_to_own: SAMPLE_RENT_TO_OWN,
    };
    setListing(samples[intent]);
    setError(null);
  }, []);

  const handleCheckAnother = useCallback(() => {
    setPhase("input");
    setResult(null);
    setError(null);
  }, []);

  return (
    <>
      <Header />
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
        {phase === "input" && (
          <InputForm
            listing={listing}
            error={error}
            onChange={setListing}
            onAnalyze={handleAnalyze}
            onLoadSample={handleLoadSample}
          />
        )}
        {phase === "loading" && <LoadingState />}
        {phase === "results" && result && (
          <Results
            result={result}
            listingIntent={listing.listingIntent ?? "buy"}
            onCheckAnother={handleCheckAnother}
          />
        )}
      </main>
      <footer className="border-t border-slate-200 py-6 text-center text-xs text-slate-500">
        TamaNaBa? MVP · For Filipino property buyers and renters · Not a licensed
        appraisal
      </footer>
    </>
  );
}
