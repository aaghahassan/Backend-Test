import type { FastifyInstance } from "fastify";
import { cacheSize, cacheEnabled } from "../services/answer-cache.js";
import { configWarnings, getProviders, providerStatus } from "../lib/llm.js";

// Quick "is the assistant healthy?" check for presentation day: open http://localhost:8080/api/ai/status
export async function aiStatusRoutes(app: FastifyInstance) {
  app.get("/ai/status", async () => ({
    ready: getProviders().length > 0,
    providers: providerStatus(),
    cached_answers: cacheEnabled() ? cacheSize() : "cache off",
    warnings: configWarnings(),
  }));
}
