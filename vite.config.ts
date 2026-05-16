import react from "@vitejs/plugin-react";
import type { IncomingMessage, ServerResponse } from "http";
import { defineConfig, loadEnv, type Plugin } from "vite";
import { buildGroundingPacket } from "./server/grounding";
import { runGeminiAnalysis } from "./server/gemini";
import { mergeGroundedAnalysis } from "./server/mergeAnalysis";
import { fetchSearchEvidence } from "./server/searchGrounding";
import { validateListing } from "./src/lib/validation";
import type { ListingInput } from "./src/types";

type NextFunction = () => void;

function analyzeMiddleware(envDir: string) {
  return (req: IncomingMessage, res: ServerResponse, next: NextFunction) => {
    if (req.url !== "/api/analyze" || req.method !== "POST") {
      next();
      return;
    }

    const env = loadEnv(process.env.NODE_ENV ?? "development", envDir, "");
    const apiKey = env.GEMINI_API_KEY;
    const model = env.GEMINI_MODEL || "gemini-2.0-flash";
    const enableSearch = env.ENABLE_SEARCH_GROUNDING !== "false";

    if (!apiKey) {
      res.statusCode = 500;
      res.setHeader("Content-Type", "application/json");
      res.end(
        JSON.stringify({
          error:
            "GEMINI_API_KEY is not set. Add it to a .env file in the project root.",
        }),
      );
      return;
    }

    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
    });

    req.on("end", async () => {
      try {
        const listing = JSON.parse(body) as ListingInput;

        const validationError = validateListing(listing);
        if (validationError) {
          res.statusCode = 400;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ error: validationError }));
          return;
        }

        let searchEvidence: string[] = [];
        if (enableSearch) {
          searchEvidence = await fetchSearchEvidence(apiKey, listing, model);
        }

        const packet = buildGroundingPacket(listing, {
          comparables: listing.comparables,
          searchEvidence,
        });

        const aiRaw = await runGeminiAnalysis(apiKey, listing, packet, model);
        const analysis = mergeGroundedAnalysis(aiRaw, packet, listing);

        res.statusCode = 200;
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify(analysis));
      } catch (err) {
        const message = err instanceof Error ? err.message : "Analysis failed.";
        res.statusCode = 500;
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify({ error: message }));
      }
    });

    req.on("error", () => {
      res.statusCode = 500;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ error: "Request error." }));
    });
  };
}

function analyzeApiPlugin(): Plugin {
  return {
    name: "tamanaba-analyze-api",
    configureServer(server) {
      const envDir = server.config.envDir || process.cwd();
      server.middlewares.use(analyzeMiddleware(envDir));
    },
    configurePreviewServer(server) {
      const envDir = server.config.envDir || process.cwd();
      server.middlewares.use(analyzeMiddleware(envDir));
    },
  };
}

export default defineConfig({
  plugins: [react(), analyzeApiPlugin()],
  server: {
    port: 5174,
  },
});
