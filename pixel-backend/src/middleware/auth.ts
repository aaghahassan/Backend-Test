import type { FastifyReply, FastifyRequest } from "fastify";
import { supabase } from "../lib/supabase.js";

// Verifies the Supabase access token sent by the frontend:
//   Authorization: Bearer <access_token>
export async function requireAuth(req: FastifyRequest, reply: FastifyReply) {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    return reply.code(401).send({ error: "Missing auth token" });
  }

  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) {
    return reply.code(401).send({ error: "Invalid or expired token" });
  }

  req.user = { id: data.user.id, email: data.user.email ?? undefined };
}
