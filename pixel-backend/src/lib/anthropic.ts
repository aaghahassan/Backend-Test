import { Anthropic } from "@anthropic-ai/sdk";
import { env } from "../config/env.js";

// null when no key is configured; the chat route returns 503 in that case
export const anthropic = env.ANTHROPIC_API_KEY
  ? new Anthropic({ apiKey: env.ANTHROPIC_API_KEY })
  : null;
