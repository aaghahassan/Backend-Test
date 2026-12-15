import { supabase } from "./supabase";

const BASE = import.meta.env.VITE_API_URL;

async function authHeaders() {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(await authHeaders()),
      ...options.headers,
    },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return res.status === 204 ? null : res.json();
}

/**
 * Streams an assistant reply. Callbacks:
 *   onDelta(text)    - a chunk of the answer text
 *   onAction(action) - e.g. { type: "focus_component", route, mesh_name, ... }
 *   onDone({ conversationId, title })
 */
export async function streamChat({ conversationId, message, onDelta, onAction, onDone, signal }) {
  const res = await fetch(`${BASE}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(await authHeaders()) },
    body: JSON.stringify({ conversationId, message }),
    signal,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const events = buffer.split("\n\n");
    buffer = events.pop() ?? "";

    for (const block of events) {
      const event = /^event: (.+)$/m.exec(block)?.[1];
      const dataLine = /^data: (.+)$/m.exec(block)?.[1];
      if (!event || !dataLine) continue;
      const data = JSON.parse(dataLine);

      if (event === "delta") onDelta?.(data.text);
      else if (event === "action") onAction?.(data);
      else if (event === "done") onDone?.(data);
      else if (event === "error") throw new Error(data.error);
    }
  }
}

export const api = {
  // chat history (synced across devices)
  listConversations: () => request("/api/conversations"),
  createConversation: (title) =>
    request("/api/conversations", { method: "POST", body: JSON.stringify({ title }) }),
  getMessages: (id) => request(`/api/conversations/${id}/messages`),
  renameConversation: (id, title) =>
    request(`/api/conversations/${id}`, { method: "PATCH", body: JSON.stringify({ title }) }),
  deleteConversation: (id) => request(`/api/conversations/${id}`, { method: "DELETE" }),

  // public catalog
  listPhones: () => request("/api/phones"),
  getPhone: (id) => request(`/api/phones/${encodeURIComponent(id)}`),
  getComponent: (id) => request(`/api/components/${encodeURIComponent(id)}`),
  listAccessories: (params = {}) => request(`/api/accessories?${new URLSearchParams(params)}`),
};