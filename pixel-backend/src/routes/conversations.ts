import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { supabase } from "../lib/supabase.js";
import { requireAuth } from "../middleware/auth.js";

const idParam = z.object({ id: z.string().uuid() });
const createBody = z.object({ title: z.string().trim().min(1).max(120).optional() });
const renameBody = z.object({ title: z.string().trim().min(1).max(120) });

export async function conversationRoutes(app: FastifyInstance) {
  app.addHook("preHandler", requireAuth);

  // List the signed-in user's conversations (newest first) - same on every device
  app.get("/conversations", async (req, reply) => {
    const { data, error } = await supabase
      .from("conversations")
      .select("id, title, created_at, updated_at")
      .eq("user_id", req.user!.id)
      .order("updated_at", { ascending: false })
      .limit(100);

    if (error) return reply.code(500).send({ error: "Failed to load conversations" });
    return { conversations: data };
  });

  app.post("/conversations", async (req, reply) => {
    const body = createBody.safeParse(req.body ?? {});
    if (!body.success) return reply.code(400).send({ error: "Invalid body" });

    const { data, error } = await supabase
      .from("conversations")
      .insert({ user_id: req.user!.id, title: body.data.title ?? "New chat" })
      .select("id, title, created_at, updated_at")
      .single();

    if (error) return reply.code(500).send({ error: "Failed to create conversation" });
    return reply.code(201).send({ conversation: data });
  });

  app.get("/conversations/:id/messages", async (req, reply) => {
    const params = idParam.safeParse(req.params);
    if (!params.success) return reply.code(400).send({ error: "Invalid id" });

    // Ownership check
    const { data: convo } = await supabase
      .from("conversations")
      .select("id")
      .eq("id", params.data.id)
      .eq("user_id", req.user!.id)
      .maybeSingle();
    if (!convo) return reply.code(404).send({ error: "Conversation not found" });

    const { data, error } = await supabase
      .from("messages")
      .select("id, role, content, actions, created_at")
      .eq("conversation_id", params.data.id)
      .order("created_at", { ascending: true });

    if (error) return reply.code(500).send({ error: "Failed to load messages" });
    return { messages: data };
  });

  app.patch("/conversations/:id", async (req, reply) => {
    const params = idParam.safeParse(req.params);
    const body = renameBody.safeParse(req.body);
    if (!params.success || !body.success) return reply.code(400).send({ error: "Invalid request" });

    const { data, error } = await supabase
      .from("conversations")
      .update({ title: body.data.title })
      .eq("id", params.data.id)
      .eq("user_id", req.user!.id)
      .select("id, title, updated_at")
      .maybeSingle();

    if (error) return reply.code(500).send({ error: "Failed to rename" });
    if (!data) return reply.code(404).send({ error: "Conversation not found" });
    return { conversation: data };
  });

  app.delete("/conversations/:id", async (req, reply) => {
    const params = idParam.safeParse(req.params);
    if (!params.success) return reply.code(400).send({ error: "Invalid id" });

    const { error } = await supabase
      .from("conversations")
      .delete()
      .eq("id", params.data.id)
      .eq("user_id", req.user!.id);

    if (error) return reply.code(500).send({ error: "Failed to delete" });
    return reply.code(204).send();
  });
}
