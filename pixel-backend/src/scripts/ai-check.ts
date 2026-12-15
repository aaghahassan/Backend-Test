// Tests every configured AI provider with real questions through the real pipeline.
// Usage: npx tsx src/scripts/ai-check.ts
import { getProviders, configWarnings } from "../lib/llm.js";
import { runAgent } from "../services/chat.js";

const noop = { onText: () => {}, onAction: () => {} };

async function main() {
  configWarnings().forEach((w) => console.log("WARNING:", w));
  const providers = getProviders();
  if (providers.length === 0) process.exit(1);

  const questions = ["Show me the telephoto camera on the Pixel 10 Pro", "Compare Pixel 10 Pro and Pixel 10 Pro Fold"];
  let anyOk = false;

  for (const p of providers) {
    console.log(`\n=== ${p.name} (${p.model}) ===`);
    for (const q of questions) {
      const t0 = Date.now();
      try {
        const r = await runAgent([{ role: "user", content: q }], noop, { only: p.name, useCache: false });
        const ms = Date.now() - t0;
        const tokens = r.maxPromptTokens ? `, prompt ${r.maxPromptTokens} tokens` : "";
        console.log(`  OK   ${ms} ms${tokens} | tools: ${r.toolCalls.join(", ") || "none"} | actions: ${r.actions.length}`);
        console.log(`       "${r.text.slice(0, 140).replace(/\n/g, " ")}"`);
        anyOk = true;
      } catch (err) {
        console.log(`  FAIL ${(err as Error).message}`);
      }
    }
  }
  console.log(anyOk ? "\nAt least one provider works." : "\nNo provider answered. Fix the errors above.");
  process.exit(anyOk ? 0 : 1);
}
main();
