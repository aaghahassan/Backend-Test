// Lists the model names each configured provider offers, so you can copy a valid one into .env
// Usage: npx tsx src/scripts/ai-models.ts
import { keyedProviders } from "../lib/llm.js";

async function main() {
  const providers = keyedProviders();
  if (providers.length === 0) {
    console.log("No API keys found. Add CEREBRAS_API_KEY / GEMINI_API_KEY / OPENROUTER_API_KEY to .env first.");
    return;
  }
  for (const p of providers) {
    console.log(`\n=== ${p.name}  (${p.baseUrl}) ===`);
    try {
      const res = await fetch(`${p.baseUrl.replace(/\/+$/, "")}/models`, {
        headers: { Authorization: `Bearer ${p.apiKey}` },
        signal: AbortSignal.timeout(20_000),
      });
      if (!res.ok) {
        console.log(`Could not list models (HTTP ${res.status}). Check the key and base URL.`);
        continue;
      }
      const json = (await res.json()) as { data?: { id: string }[]; models?: { name: string }[] };
      let ids = (json.data ?? []).map((m) => m.id).concat((json.models ?? []).map((m) => m.name));
      if (p.name === "openrouter") {
        const free = ids.filter((id) => id.endsWith(":free"));
        console.log(`(${free.length} free models; showing those)`);
        ids = free;
      }
      ids.sort().slice(0, 80).forEach((id) => console.log("  " + id));
      if (ids.length > 80) console.log(`  ... and ${ids.length - 80} more`);
    } catch (err) {
      console.log(`Failed: ${(err as Error).message}`);
    }
  }
  console.log("\nCopy a model name into .env, e.g. CEREBRAS_MODEL=<name>. Pick one that supports tool/function calling.");
}
main();
