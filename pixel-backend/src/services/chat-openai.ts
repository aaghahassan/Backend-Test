// Chat agent for any OpenAI-compatible API (Chat Completions + tools):
// Cerebras, Google Gemini, OpenRouter, Groq, a local Ollama server, and others.
import type { MessageParam, Tool } from "@anthropic-ai/sdk/resources/messages.js";
import type { ProviderConfig } from "../lib/llm.js";
import {
  LlmError,
  MAX_ITERATIONS,
  SYSTEM_PROMPT,
  type AgentResult,
} from "./agent-shared.js";
import { buildTools, runTool, type FocusAction } from "./tools.js";

type ToolCall = {
  id?: string;
  type?: string;
  function?: { name?: string; arguments?: string };
  [k: string]: unknown;
};
type Message = {
  role: "system" | "user" | "assistant" | "tool";
  content?: string | null;
  tool_calls?: ToolCall[];
  tool_call_id?: string;
  [k: string]: unknown;
};

const REQUEST_TIMEOUT_MS = 30_000;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Anthropic-style tool definitions -> OpenAI-style. Tools with no parameters omit `parameters`
// entirely, because some providers reject an empty object schema.
export function toOpenAITools(tools: Tool[]) {
  return tools.map((t) => {
    const schema = t.input_schema as { properties?: Record<string, unknown> };
    const hasParams = schema.properties && Object.keys(schema.properties).length > 0;
    return {
      type: "function",
      function: {
        name: t.name,
        description: t.description ?? "",
        ...(hasParams ? { parameters: t.input_schema } : {}),
      },
    };
  });
}

async function chatCompletion(provider: ProviderConfig, body: Record<string, unknown>): Promise<any> {
  const url = `${provider.baseUrl.replace(/\/+$/, "")}/chat/completions`;

  for (let attempt = 0; attempt < 2; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${provider.apiKey}` },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
      if (res.ok) return await res.json();

      const detail = (await res.text().catch(() => "")).slice(0, 300);
      if (res.status === 429) {
        const retry = Number(res.headers.get("retry-after"));
        throw new LlmError(`${provider.name}: rate limited`, "RATE_LIMITED", Number.isFinite(retry) ? retry : undefined);
      }
      if (res.status === 401 || res.status === 403)
        throw new LlmError(`${provider.name}: key rejected (${res.status}). Check the API key. ${detail}`, "CONFIG");
      if (res.status === 404)
        throw new LlmError(`${provider.name}: not found (404). Check the model name / base URL. ${detail}`, "CONFIG");
      if (res.status === 400 && /api key|api_key|unauthorized|permission/i.test(detail))
        throw new LlmError(`${provider.name}: the API key looks invalid. Check the key in .env`, "CONFIG");
      if (res.status === 400 || res.status === 413 || res.status === 422)
        throw new LlmError(`${provider.name}: request rejected (${res.status}). ${detail}`, "BAD_REQUEST");
      if ((res.status === 502 || res.status === 503 || res.status === 504 || res.status === 500) && attempt === 0) {
        await sleep(800);
        continue;
      }
      throw new LlmError(`${provider.name}: error ${res.status}. ${detail}`, "UPSTREAM");
    } catch (err) {
      if (err instanceof LlmError) throw err;
      if (attempt === 1) throw new LlmError(`${provider.name}: unreachable (${(err as Error).message})`, "UPSTREAM");
      await sleep(500);
    } finally {
      clearTimeout(timer);
    }
  }
  throw new LlmError(`${provider.name}: unavailable`, "UPSTREAM");
}

export async function runAgentOpenAI(
  provider: ProviderConfig,
  history: MessageParam[]
): Promise<AgentResult> {
  const tools = toOpenAITools(await buildTools());
  const messages: Message[] = [
    { role: "system", content: SYSTEM_PROMPT },
    ...history.map((m) => ({
      role: m.role,
      content: typeof m.content === "string" ? m.content : "",
    })),
  ];

  const actions: FocusAction[] = [];
  const toolCalls: string[] = [];
  const texts: string[] = [];
  let maxPromptTokens = 0;

  for (let i = 0; i < MAX_ITERATIONS; i++) {
    const data = await chatCompletion(provider, {
      model: provider.model,
      messages,
      tools,
      tool_choice: "auto",
      temperature: 0.2, // stay close to the tool data
      max_tokens: 1024,
      ...(provider.reasoningEffort ? { reasoning_effort: provider.reasoningEffort } : {}),
    });

    const used = Number(data?.usage?.prompt_tokens);
    if (Number.isFinite(used)) maxPromptTokens = Math.max(maxPromptTokens, used);

    const msg = data?.choices?.[0]?.message as Message | undefined;
    if (!msg) throw new LlmError(`${provider.name}: empty response`, "UPSTREAM");

    const calls = msg.tool_calls ?? [];
    if (typeof msg.content === "string" && msg.content.trim()) texts.push(msg.content.trim());
    if (calls.length === 0) break;

    // Some providers omit tool-call ids; make sure every call has one
    calls.forEach((c, idx) => {
      if (!c.id) c.id = `call_${i}_${idx}`;
    });
    // Echo the assistant message back, keeping only the fields every provider accepts. Extra
    // top-level fields some providers return (e.g. "reasoning") can make the next request fail,
    // but per-call extras such as Gemini's "extra_content" (thought signatures) must be kept.
    messages.push({
      role: "assistant",
      content: msg.content ?? "",
      tool_calls: calls.map((c) => ({
        id: c.id,
        type: "function",
        function: { name: c.function?.name, arguments: c.function?.arguments ?? "{}" },
        ...(c.extra_content ? { extra_content: c.extra_content } : {}),
      })),
    });

    for (const call of calls) {
      let input: unknown = {};
      try {
        input = JSON.parse(call.function?.arguments || "{}");
      } catch {
        input = {};
      }
      const toolName = call.function?.name ?? "";
      toolCalls.push(toolName);
      const result = await runTool(toolName, input, { emitAction: (a) => actions.push(a) });
      messages.push({ role: "tool", tool_call_id: call.id, content: result.content });
    }
  }

  return {
    text: texts.join("\n\n").trim(),
    actions,
    toolCalls,
    provider: provider.name,
    maxPromptTokens: maxPromptTokens || undefined,
  };
}
