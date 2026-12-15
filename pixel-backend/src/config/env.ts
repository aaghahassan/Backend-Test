import "dotenv/config";
import { z } from "zod";

// A blank line such as `GEMINI_MODEL=` in .env behaves like "not set"
const blank = <T extends z.ZodTypeAny>(schema: T) =>
  z.preprocess((v) => (v === "" ? undefined : v), schema);
const optStr = blank(z.string().optional());
const optUrl = blank(z.string().url().optional());

const schema = z.object({
  PORT: z.coerce.number().default(8080),
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  CORS_ORIGINS: z.string().default("http://localhost:5173"),
  SUPABASE_URL: z.string().url(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(20),

  // ---------- AI providers: tried in this order; the next one is used if one fails ----------
  LLM_ORDER: blank(z.string().default("groq,cerebras,gemini,openrouter,custom,anthropic")),
  LLM_COMPACT: blank(z.enum(["on", "off"]).default("on")), // smaller prompts (needed for small context windows)
  ANSWER_CACHE: blank(z.enum(["on", "off"]).default("on")), // remember verified answers

  GROQ_API_KEY: optStr,
  GROQ_MODEL: optStr,
  GROQ_BASE_URL: optUrl,

  CEREBRAS_API_KEY: optStr,
  CEREBRAS_MODEL: optStr,
  CEREBRAS_BASE_URL: optUrl,

  GEMINI_API_KEY: optStr,
  GEMINI_MODEL: optStr,
  GEMINI_BASE_URL: optUrl,
  GEMINI_REASONING_EFFORT: optStr,

  OPENROUTER_API_KEY: optStr,
  OPENROUTER_MODEL: optStr,
  OPENROUTER_BASE_URL: optUrl,

  // "custom": any other OpenAI-compatible provider (also the old LLM_* settings)
  LLM_API_KEY: optStr,
  LLM_BASE_URL: optUrl,
  LLM_MODEL: optStr,
  LLM_REASONING_EFFORT: optStr,

  ANTHROPIC_API_KEY: optStr,
  CHAT_MODEL: blank(z.string().default("claude-sonnet-5-5")),
  EMBEDDING_API_KEY: optStr,
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  console.error("Invalid environment variables:", parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = {
  ...parsed.data,
  corsOrigins: parsed.data.CORS_ORIGINS.split(",").map((s) => s.trim()),
};
