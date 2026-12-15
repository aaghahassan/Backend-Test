import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { env } from "../config/env.js";
import { getProviders } from "../lib/llm.js";
import { supabase } from "../lib/supabase.js";
import { requireAuth } from "../middleware/auth.js";
import { runAgent, toModelMessages, type StoredMessage } from "../services/chat.js";
import { LlmError } from "../services/agent-shared.js";

const bodySchema = z.object({
  conversationId: z.string().uuid().optional(),
  message: z.string().trim().min(1).max(2000),
});

const HISTORY_LIMIT = 20;

export async function chatRoutes(app: FastifyInstance) {
  app.addHook("preHandler", requireAuth);

  app.post(
    "/chat",
    { config: { rateLimit: { max: 15, timeWindow: "1 minute" } } },
    async (req, reply) => {
      if (getProviders().length === 0) return reply.code(503).send({ error: "AI assistant is not configured" });

      const body = bodySchema.safeParse(req.body);
      if (!body.success) return reply.code(400).send({ error: "Invalid message" });
      const userId = req.user!.id;
      const { message } = body.data;

      // 1. Find (ownership-checked) or create the conversation
      let conversationId = body.data.conversationId;
      let title: string | undefined;
      if (conversationId) {
        const { data } = await supabase
          .from("conversations")
          .select("id, title")
          .eq("id", conversationId)
          .eq("user_id", userId)
          .maybeSingle();
        if (!data) return reply.code(404).send({ error: "Conversation not found" });
        title = data.title;
      } else {
        title = message.slice(0, 60);
        const { data, error } = await supabase
          .from("conversations")
          .insert({ user_id: userId, title })
          .select("id")
          .single();
        if (error || !data) return reply.code(500).send({ error: "Failed to create conversation" });
        conversationId = data.id;
      }

      // 2. Save the user's message, then load recent history
      const { error: insertErr } = await supabase
        .from("messages")
        .insert({ conversation_id: conversationId, role: "user", content: message });
      if (insertErr) return reply.code(500).send({ error: "Failed to save message" });

      const { data: rows, error: histErr } = await supabase
        .from("messages")
        .select("role, content")
        .eq("conversation_id", conversationId)
        .order("created_at", { ascending: false })
        .limit(HISTORY_LIMIT);
      if (histErr) return reply.code(500).send({ error: "Failed to load history" });

      const history = toModelMessages((rows ?? []).reverse() as StoredMessage[]);

      // 3. Stream the answer as Server-Sent Events.
      // reply.hijack() bypasses Fastify's plugins, so the CORS header is set by hand.
      const origin = req.headers.origin;
      reply.hijack();
      const raw = reply.raw;
      raw.writeHead(200, {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
        "X-Accel-Buffering": "no",
        ...(origin && env.corsOrigins.includes(origin)
          ? { "Access-Control-Allow-Origin": origin, Vary: "Origin" }
          : {}),
      });

      const send = (event: string, data: unknown) => {
        if (raw.writableEnded || raw.destroyed) return;
        raw.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
      };

      try {
        const { text, actions } = await runAgent(history, {
          onText: (t) => send("delta", { text: t }),
          onAction: (a) => send("action", a),
        });

        await supabase.from("messages").insert({
          conversation_id: conversationId,
          role: "assistant",
          content: text || "Sorry, I couldn't put together an answer. Please try again.",
          actions: actions.length ? actions : null,
        });

        send("done", { conversationId, title });
      } catch (err) {
        req.log.error(err);
        const friendly =
          err instanceof LlmError && err.code === "RATE_LIMITED"
            ? "The assistant is busy right now (usage limit reached). Please wait a minute and try again."
            : "The assistant ran into a problem. Please try again.";
        send("error", { error: friendly });
      } finally {
        raw.end();
      }
    }
  );
}
