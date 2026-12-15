import { useEffect, useRef, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useChat } from "./useChat";
import AuthPanel from "./AuthPanel";

const SUGGESTIONS = [
  "Compare Pixel 10 Pro and Pixel 10 Pro Fold",
  "Show me the telephoto camera",
  "What colors does the Pro come in?",
  "What does the Tensor G5 board do?",
];

export default function ChatWidget() {
  const { user, loading, signOut } = useAuth();
  const chat = useChat(user);
  const [open, setOpen] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [input, setInput] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat.messages, open]);

  const submit = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    chat.send(input);
    setInput("");
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close assistant" : "Open Pixel assistant"}
        className="fixed bottom-5 right-5 z-[60] flex h-14 items-center gap-2 rounded-full bg-blue-500 px-5 text-sm font-semibold text-white shadow-xl transition hover:bg-blue-400"
      >
        <span aria-hidden="true">{open ? "✕" : "✦"}</span>
        <span className="hidden sm:inline">{open ? "Close" : "Ask Pixel AI"}</span>
      </button>

      {open && (
        <div className="fixed bottom-24 right-4 z-[60] flex h-[min(72vh,560px)] w-[min(92vw,380px)] flex-col overflow-hidden rounded-2xl border border-white/10 bg-neutral-950 text-white shadow-2xl">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-500 text-xs font-bold">
                G
              </span>
              <span className="text-sm font-semibold">Pixel assistant</span>
            </div>
            {user && (
              <div className="flex items-center gap-1 text-xs text-white/70">
                <button type="button" onClick={chat.newChat} className="rounded-lg px-2 py-1 hover:bg-white/10">
                  New
                </button>
                <button
                  type="button"
                  onClick={() => setShowHistory((s) => !s)}
                  className="rounded-lg px-2 py-1 hover:bg-white/10"
                >
                  History
                </button>
                <button type="button" onClick={signOut} className="rounded-lg px-2 py-1 hover:bg-white/10">
                  Sign out
                </button>
              </div>
            )}
          </div>

          {loading ? (
            <div className="flex flex-1 items-center justify-center text-sm text-white/60">Loading…</div>
          ) : !user ? (
            <AuthPanel />
          ) : showHistory ? (
            <div className="flex-1 overflow-y-auto p-3">
              {chat.conversations.length === 0 && (
                <p className="p-3 text-sm text-white/50">No saved chats yet.</p>
              )}
              {chat.conversations.map((c) => (
                <div
                  key={c.id}
                  className={`group flex items-center justify-between rounded-xl px-3 py-2 text-sm hover:bg-white/10 ${
                    c.id === chat.activeId ? "bg-white/10" : ""
                  }`}
                >
                  <button
                    type="button"
                    className="flex-1 truncate text-left"
                    onClick={() => {
                      chat.openConversation(c.id);
                      setShowHistory(false);
                    }}
                  >
                    {c.title}
                  </button>
                  <button
                    type="button"
                    aria-label="Delete chat"
                    onClick={() => chat.removeConversation(c.id)}
                    className="ml-2 text-white/40 hover:text-red-400"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <>
              <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
                {chat.messages.length === 0 && (
                  <div>
                    <p className="text-sm text-white/70">
                      Ask me anything about the Pixel 10 Pro, the Pixel 10 Pro Fold, their parts and
                      accessories. I can also take you to any component in 3D.
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {SUGGESTIONS.map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => chat.send(s)}
                          className="rounded-full border border-white/15 px-3 py-1.5 text-xs text-white/80 hover:bg-white/10"
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {chat.messages.map((m, i) => (
                  <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
                    <div
                      className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                        m.role === "user" ? "bg-blue-500 text-white" : "bg-white/10 text-white"
                      }`}
                    >
                      {m.content || (chat.busy && i === chat.messages.length - 1 ? "…" : "")}
                      {(m.actions || [])
                        .filter((a) => a.type === "focus_component")
                        .map((a, j) => (
                          <button
                            key={j}
                            type="button"
                            onClick={() => chat.handleAction(a)}
                            className="mt-2 block rounded-lg bg-white/15 px-2.5 py-1.5 text-xs font-medium hover:bg-white/25"
                          >
                            View {a.component_name} in 3D →
                          </button>
                        ))}
                    </div>
                  </div>
                ))}
                {chat.error && <p className="text-sm text-red-400">{chat.error}</p>}
                <div ref={bottomRef} />
              </div>

              <form onSubmit={submit} className="flex items-center gap-2 border-t border-white/10 p-3">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  maxLength={2000}
                  placeholder="Ask about a Pixel…"
                  className="flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white placeholder-white/40 outline-none focus:border-blue-400"
                />
                <button
                  type="submit"
                  disabled={chat.busy || !input.trim()}
                  className="rounded-xl bg-blue-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-400 disabled:opacity-50"
                >
                  Send
                </button>
              </form>
            </>
          )}
        </div>
      )}
    </>
  );
}
