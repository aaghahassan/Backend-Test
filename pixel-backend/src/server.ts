import Fastify from "fastify";
import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import rateLimit from "@fastify/rate-limit";
import { env } from "./config/env.js";
import { healthRoutes } from "./routes/health.js";
import { conversationRoutes } from "./routes/conversations.js";
import { catalogRoutes } from "./routes/catalog.js";
import { chatRoutes } from "./routes/chat.js";
import { aiStatusRoutes } from "./routes/ai-status.js";

const app = Fastify({
  logger: { level: env.NODE_ENV === "production" ? "info" : "debug" },
  bodyLimit: 100_000, // 100 KB: chat payloads are small
});

await app.register(helmet);
await app.register(cors, {
  origin: env.corsOrigins,
  methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
});
await app.register(rateLimit, { max: 100, timeWindow: "1 minute" });

await app.register(healthRoutes);
await app.register(catalogRoutes, { prefix: "/api" });
await app.register(conversationRoutes, { prefix: "/api" });
await app.register(chatRoutes, { prefix: "/api" });
await app.register(aiStatusRoutes, { prefix: "/api" });

app.setErrorHandler((err: Error & { statusCode?: number }, req, reply) => {
  req.log.error(err);
  reply.code(err.statusCode ?? 500).send({ error: "Something went wrong" });
});

try {
  await app.listen({ port: env.PORT, host: "0.0.0.0" });
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
