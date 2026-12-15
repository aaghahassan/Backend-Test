# Presentation-day checklist (AI assistant)

## Setup, one time
1. Put your keys in `pixel-backend/.env` (see `.env.example`): GROQ and GEMINI are both free without a card.
2. See valid model names:           `npx tsx src/scripts/ai-models.ts`
   Copy one that supports tool calling into `GROQ_MODEL=` (and `CEREBRAS_MODEL=` if you use it).

## 1-2 days before
1. Start the backend (`npm run dev`) and run, in another window:
   `npx tsx src/scripts/ai-check.ts`        -> every provider you configured should say OK
2. Run the quality test:
   `npx tsx src/scripts/ai-eval.ts`         -> aim for every test PASS
   - A FAIL shows the question, what was wrong, and the answer given.
   - If a test fails because YOUR wording differs (e.g. a spec you changed), edit that test in
     `src/scripts/ai-eval.ts`. If the AI is wrong, tell me the question and the answer.
3. Save the verified answers for the demo:
   `npx tsx src/scripts/ai-eval.ts --cache` -> passed questions now answer instantly, without any provider.
4. Rehearse your demo questions in the real chat window. Any question you ask once and that works
   is NOT remembered automatically (only the eval's --cache saves answers), so add your own demo
   questions to the TESTS list in `ai-eval.ts` and run it with --cache.

## Morning of the presentation
1. Start the backend and the frontend. Open http://localhost:8080/api/ai/status
   - "ready": true, and every provider "state": "ready".
   - "cached_answers" should be the number you saved.
2. Ask your 3 main demo questions once in the chat to be sure.
3. Have a backup: a phone hotspot in case the Wi-Fi fails, and this checklist.

## If something goes wrong on stage
- Chat says "busy": wait about a minute; the next provider is probably already answering.
- Open http://localhost:8080/api/ai/status to see which provider is cooling down and why.
- Cached demo questions keep working even if every provider is down, as long as the backend is running.
- Do not clear the cache before presenting (`ai-cache-clear.ts` deletes all saved answers).

## Cost and limits
- Free tiers have limits. Do not run `ai-eval.ts` over and over on the day: each run uses about 30-60 requests.
- Some sources say Groq's free daily limit per model drops to about 100 requests from 14 Dec 2026.
  Check the real number on the limits page in your Groq console. With the answer cache, a presentation needs only a few dozen requests.
- Run the full `ai-eval.ts` on one provider at a time (`--provider=gemini`), so one provider's daily limit is not used up.
