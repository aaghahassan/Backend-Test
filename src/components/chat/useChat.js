import { useCallback, useEffect, useRef, useState } from "react";
import { api, streamChat } from "../../lib/api";
import { useChatActions } from "../../hooks/useChatActions";

export function useChat(user) {
  const handleAction = useChatActions();
  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const abortRef = useRef(null);

  const refreshConversations = useCallback(async () => {
    try {
      const { conversations } = await api.listConversations();
      setConversations(conversations);
    } catch {
      /* history list is optional; ignore */
    }
  }, []);

  // Load the user's history (same on every device) when they sign in; clear it on sign out
  useEffect(() => {
    if (user) {
      refreshConversations();
    } else {
      setConversations([]);
      setActiveId(null);
      setMessages([]);
    }
  }, [user?.id, refreshConversations]); // eslint-disable-line react-hooks/exhaustive-deps

  const openConversation = useCallback(async (id) => {
    setError("");
    setActiveId(id);
    try {
      const { messages } = await api.getMessages(id);
      setMessages(
        messages.map((m) => ({ role: m.role, content: m.content, actions: m.actions || [] }))
      );
    } catch (err) {
      setError(err.message);
    }
  }, []);

  const newChat = useCallback(() => {
    abortRef.current?.abort();
    setActiveId(null);
    setMessages([]);
    setError("");
  }, []);

  const removeConversation = useCallback(
    async (id) => {
      try {
        await api.deleteConversation(id);
        if (id === activeId) newChat();
        refreshConversations();
      } catch (err) {
        setError(err.message);
      }
    },
    [activeId, newChat, refreshConversations]
  );

  const send = useCallback(
    async (text) => {
      const message = text.trim();
      if (!message || busy) return;
      setError("");
      setBusy(true);
      setMessages((m) => [
        ...m,
        { role: "user", content: message },
        { role: "assistant", content: "", actions: [] },
      ]);

      const updateLast = (fn) =>
        setMessages((m) => {
          const copy = [...m];
          copy[copy.length - 1] = fn(copy[copy.length - 1]);
          return copy;
        });

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        await streamChat({
          conversationId: activeId ?? undefined,
          message,
          signal: controller.signal,
          onDelta: (t) => updateLast((last) => ({ ...last, content: last.content + t })),
          onAction: (action) => {
            updateLast((last) => ({ ...last, actions: [...(last.actions || []), action] }));
            handleAction(action);
          },
          onDone: ({ conversationId }) => {
            setActiveId(conversationId);
            refreshConversations();
          },
        });
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Something went wrong");
          // drop the empty assistant bubble if nothing came back
          setMessages((m) => {
            const last = m[m.length - 1];
            return last && last.role === "assistant" && !last.content ? m.slice(0, -1) : m;
          });
        }
      } finally {
        setBusy(false);
      }
    },
    [activeId, busy, handleAction, refreshConversations]
  );

  return {
    conversations,
    activeId,
    messages,
    busy,
    error,
    send,
    newChat,
    openConversation,
    removeConversation,
    handleAction,
  };
}
