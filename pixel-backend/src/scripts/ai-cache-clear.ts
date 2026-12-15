// Usage: npx tsx src/scripts/ai-cache-clear.ts
import { cacheSize, clearCache } from "../services/answer-cache.js";
const n = cacheSize();
clearCache();
console.log(`Cleared ${n} cached answers.`);
