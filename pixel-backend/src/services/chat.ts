import type Anthropic from "@anthropic-ai/sdk";
import { env } from "../config/env.js";
import { anthropic } from "../lib/anthropic.js";
import { buildTools, runTool, type FocusAction } from "./tools.js";
import {
  cooldownRemaining,
  getProviders,
  markFailure,
  markSuccess,
  type ProviderConfig,
} from "../lib/llm.js";
import { cacheEnabled, getCached, setCached } from "./answer-cache.js";
import { stripMarkdown } from "../lib/plain-text.js";
import { runAgentOpenAI } from "./chat-openai.js";
import {
  LlmError,
  MAX_ITERATIONS,
  SYSTEM_PROMPT,
  type AgentCallbacks,
  type AgentResult,
} from "./agent-shared.js";

export interface StoredMessage {
  role: "user" | "assistant";
  content: string;
}

// The API requires alternating roles. A failed earlier turn can leave two user messages in a row,
// so consecutive same-role messages are merged.
export function toModelMessages(rows: StoredMessage[]): Anthropic.MessageParam[] {
  const out: Anthropic.MessageParam[] = [];
  for (const row of rows) {
    const last = out[out.length - 1];
    if (last && last.role === row.role && typeof last.content === "string") {
      last.content = `${last.content}\n\n${row.content}`;
    } else {
      out.push({ role: row.role, content: row.content });
    }
  }
  while (out.length && out[0].role !== "user") out.shift();
  return out;
}

export interface RunOptions {
  useCache?: boolean; // default true
  only?: string; // force one provider by name (used by the check / eval scripts)
}

async function runWith(provider: ProviderConfig, history: Anthropic.MessageParam[]): Promise<AgentResult> {
  if (provider.kind === "anthropic") {
    const r = await runAgentAnthropic(history, { onText: () => {}, onAction: () => {} });
    return { ...r, provider: provider.name };
  }
  return runAgentOpenAI(provider, history);
}

// Answers a question: cache first, then each configured provider in order. A provider that
// fails (rate limit, outage, bad key) is skipped for a while and the next one takes over.
export async function runAgent(
  history: Anthropic.MessageParam[],
  cb: AgentCallbacks,
  opts: RunOptions = {}
): Promise<AgentResult> {
  const all = getProviders().filter((p) => !opts.only || p.name === opts.only);
  if (all.length === 0) throw new LlmError("No AI provider is configured", "CONFIG");

  const single = history.length === 1 && typeof history[0].content === "string" ? history[0].content : null;
  const useCache = opts.useCache !== false && cacheEnabled() && !opts.only;

  if (single && useCache) {
    const hit = getCached(single);
    if (hit) {
      hit.actions.forEach((a) => cb.onAction(a));
      if (hit.text) cb.onText(hit.text);
      return { text: hit.text, actions: hit.actions, toolCalls: [], provider: hit.provider, cached: true };
    }
  }

  // Providers that are not cooling down go first; the cooling ones are a last resort.
  const ready = all.filter((p) => opts.only || cooldownRemaining(p.name) === 0);
  const cooling = all.filter((p) => !ready.includes(p));
  let lastError: LlmError | null = null;

  for (const provider of [...ready, ...cooling]) {
    try {
      const result = await runWith(provider, history);
      result.text = stripMarkdown(result.text);
      markSuccess(provider.name);
      result.actions.forEach((a) => cb.onAction(a));
      if (result.text) cb.onText(result.text);
      if (single && useCache && result.text) {
        setCached(single, { text: result.text, actions: result.actions, provider: provider.name });
      }
      return result;
    } catch (err) {
      const e = err instanceof LlmError ? err : new LlmError((err as Error).message, "UPSTREAM");
      markFailure(provider.name, e.code, e.message, e.retryAfterSec);
      console.warn(`[ai] ${provider.name} failed (${e.code}): ${e.message}`);
      lastError = e;
    }
  }
  throw lastError ?? new LlmError("No AI provider answered", "UPSTREAM");
}

async function runAgentAnthropic(history: Anthropic.MessageParam[], cb: AgentCallbacks): Promise<AgentResult> {
  if (!anthropic) throw new LlmError("Anthropic client not configured", "CONFIG");

  const tools = await buildTools();
  const messages: Anthropic.MessageParam[] = [...history];
  const actions: FocusAction[] = [];
  const toolCalls: string[] = [];
  let fullText = "";

  for (let i = 0; i < MAX_ITERATIONS; i++) {
    if (i > 0 && fullText && !fullText.endsWith("\n")) {
      fullText += "\n\n";
      cb.onText("\n\n");
    }

    const stream = anthropic.messages.stream({
      model: env.CHAT_MODEL,
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      tools,
      messages,
    });
    stream.on("text", (t) => {
      fullText += t;
      cb.onText(t);
    });

    const message = await stream.finalMessage();
    messages.push({ role: "assistant", content: message.content });

    if (message.stop_reason !== "tool_use") break;

    const results: Anthropic.ToolResultBlockParam[] = [];
    for (const block of message.content) {
      if (block.type !== "tool_use") continue;
      toolCalls.push(block.name);
      const result = await runTool(block.name, block.input, {
        emitAction: (a) => {
          actions.push(a);
          cb.onAction(a);
        },
      });
      results.push({
        type: "tool_result",
        tool_use_id: block.id,
        content: result.content,
        is_error: result.isError,
      });
    }
    messages.push({ role: "user", content: results });
  }

  return { text: fullText.trim(), actions, toolCalls };
}
