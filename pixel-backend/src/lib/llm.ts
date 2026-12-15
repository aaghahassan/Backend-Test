// Which AI providers are configured, in which order they are tried, and which ones are
// temporarily "cooling down" after a failure (so we don't waste time on a provider that is
// rate-limited or down).
import { env } from "../config/env.js";
import type { LlmErrorCode } from "../services/agent-shared.js";

export type ProviderKind = "openai" | "anthropic";

export interface ProviderConfig {
  name: string;
  kind: ProviderKind;
  baseUrl: string;
  apiKey: string;
  model: string;
  reasoningEffort?: string;
}

const BASE_URLS = {
  groq: "https://api.groq.com/openai/v1",
  cerebras: "https://api.cerebras.ai/v1", // confirm in your Cerebras dashboard/docs if calls fail
  gemini: "https://generativelanguage.googleapis.com/v1beta/openai/",
  openrouter: "https://openrouter.ai/api/v1",
};

// Providers that have an API key (even if the model name is still missing)
export function keyedProviders() {
  const list: { name: string; baseUrl: string; apiKey: string }[] = [];
  if (env.GROQ_API_KEY)
    list.push({ name: "groq", baseUrl: env.GROQ_BASE_URL ?? BASE_URLS.groq, apiKey: env.GROQ_API_KEY });
  if (env.CEREBRAS_API_KEY)
    list.push({ name: "cerebras", baseUrl: env.CEREBRAS_BASE_URL ?? BASE_URLS.cerebras, apiKey: env.CEREBRAS_API_KEY });
  if (env.GEMINI_API_KEY)
    list.push({ name: "gemini", baseUrl: env.GEMINI_BASE_URL ?? BASE_URLS.gemini, apiKey: env.GEMINI_API_KEY });
  if (env.OPENROUTER_API_KEY)
    list.push({ name: "openrouter", baseUrl: env.OPENROUTER_BASE_URL ?? BASE_URLS.openrouter, apiKey: env.OPENROUTER_API_KEY });
  if (env.LLM_API_KEY)
    list.push({ name: "custom", baseUrl: env.LLM_BASE_URL ?? BASE_URLS.gemini, apiKey: env.LLM_API_KEY });
  return list;
}

function build(name: string): ProviderConfig | null {
  const keyed = keyedProviders().find((p) => p.name === name);
  switch (name) {
    case "groq":
      return keyed && env.GROQ_MODEL ? { ...keyed, kind: "openai", model: env.GROQ_MODEL } : null;
    case "cerebras":
      return keyed && env.CEREBRAS_MODEL
        ? { ...keyed, kind: "openai", model: env.CEREBRAS_MODEL }
        : null;
    case "gemini":
      return keyed
        ? {
            ...keyed,
            kind: "openai",
            model: env.GEMINI_MODEL ?? "gemini-2.5-flash",
            reasoningEffort: env.GEMINI_REASONING_EFFORT ?? "low",
          }
        : null;
    case "openrouter":
      return keyed && env.OPENROUTER_MODEL
        ? { ...keyed, kind: "openai", model: env.OPENROUTER_MODEL }
        : null;
    case "custom":
      return keyed
        ? {
            ...keyed,
            kind: "openai",
            model: env.LLM_MODEL ?? "gemini-2.5-flash",
            reasoningEffort: env.LLM_REASONING_EFFORT,
          }
        : null;
    case "anthropic":
      return env.ANTHROPIC_API_KEY
        ? { name, kind: "anthropic", baseUrl: "", apiKey: env.ANTHROPIC_API_KEY, model: env.CHAT_MODEL }
        : null;
    default:
      return null;
  }
}

// Fully configured providers, in the order given by LLM_ORDER
export function getProviders(): ProviderConfig[] {
  return env.LLM_ORDER.split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)
    .map(build)
    .filter((p): p is ProviderConfig => p !== null);
}

// Helpful hints about half-finished configuration (a key without a model, etc.)
export function configWarnings(): string[] {
  const w: string[] = [];
  if (env.GROQ_API_KEY && !env.GROQ_MODEL)
    w.push("GROQ_API_KEY is set but GROQ_MODEL is empty. Run: npx tsx src/scripts/ai-models.ts");
  if (env.CEREBRAS_API_KEY && !env.CEREBRAS_MODEL)
    w.push("CEREBRAS_API_KEY is set but CEREBRAS_MODEL is empty. Run: npx tsx src/scripts/ai-models.ts");
  if (env.OPENROUTER_API_KEY && !env.OPENROUTER_MODEL)
    w.push("OPENROUTER_API_KEY is set but OPENROUTER_MODEL is empty. Run: npx tsx src/scripts/ai-models.ts");
  if (getProviders().length === 0) w.push("No AI provider is configured yet (see .env.example).");
  return w;
}

// ---------- cooldowns ----------
const cooldowns = new Map<string, { until: number; reason: string }>();
const lastOk = new Map<string, number>();

const COOLDOWN_SEC: Record<LlmErrorCode, number> = {
  RATE_LIMITED: 60,
  UPSTREAM: 30,
  CONFIG: 600, // wrong key/model: don't retry for 10 minutes
  BAD_REQUEST: 0, // usually specific to this one request
};

export function markFailure(name: string, code: LlmErrorCode, message: string, retryAfterSec?: number) {
  let sec = COOLDOWN_SEC[code];
  if (code === "RATE_LIMITED" && retryAfterSec) sec = Math.min(Math.max(retryAfterSec, 30), 300);
  if (sec > 0) cooldowns.set(name, { until: Date.now() + sec * 1000, reason: `${code}: ${message}`.slice(0, 200) });
}

export function markSuccess(name: string) {
  cooldowns.delete(name);
  lastOk.set(name, Date.now());
}

export function cooldownRemaining(name: string): number {
  const c = cooldowns.get(name);
  if (!c) return 0;
  const left = Math.ceil((c.until - Date.now()) / 1000);
  if (left <= 0) {
    cooldowns.delete(name);
    return 0;
  }
  return left;
}

export function providerStatus() {
  return getProviders().map((p) => {
    const left = cooldownRemaining(p.name);
    return {
      name: p.name,
      model: p.model,
      state: left > 0 ? "cooling_down" : "ready",
      cooldown_seconds: left,
      last_error: left > 0 ? cooldowns.get(p.name)?.reason : undefined,
      last_success: lastOk.get(p.name) ? new Date(lastOk.get(p.name)!).toISOString() : undefined,
    };
  });
}
