"use client";

import { useEffect, useRef, useState } from "react";
import { BeamMark } from "@/components/Logo";
import { SendIcon, CloseIcon } from "@/components/icons";
import type { ChatMessage } from "@/lib/types";

type Msg = { id: string; role: "user" | "assistant"; content: string };

/** Say what actually stopped a message, so the person knows what to do. */
function chatErrorMessage(
  data: { error?: string; window?: string; limit?: number } | null
): string {
  switch (data?.error) {
    case "ai_error":
      return "Beam couldn't respond just now. Please try again.";
    case "rate_limited":
      return data.window === "hour"
        ? `You've reached the limit of ${data.limit} messages an hour. Try again a little later.`
        : `You've reached the limit of ${data.limit} messages a day. Try again tomorrow.`;
    case "subscription_required":
      return "Your plan isn't active. Open your account to sort it out.";
    case "device_required":
      return "This device is no longer signed in to your plan. Refresh the page.";
    default:
      return "Something went wrong. Please try again.";
  }
}

function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function BeamPanel({
  initialMessages,
  date,
  dateLabel,
}: {
  initialMessages: ChatMessage[];
  date: string;
  dateLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>(
    initialMessages.map((m) => ({
      id: m.id,
      role: m.role,
      content: m.content,
    }))
  );
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ block: "end" });
      inputRef.current?.focus();
    }
  }, [open, messages, sending]);

  async function send() {
    const value = input.trim();
    if (!value || sending) return;
    setError(null);
    setInput("");
    const userMsg: Msg = { id: uid(), role: "user", content: value };
    setMessages((prev) => [...prev, userMsg]);
    setSending(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: value, date, dateLabel }),
      });
      const data = await res.json();
      if (!res.ok || !data.reply) {
        setError(chatErrorMessage(data));
      } else {
        setMessages((prev) => [
          ...prev,
          { id: uid(), role: "assistant", content: data.reply as string },
        ]);
      }
    } catch {
      setError("Couldn't reach Beam. Check your connection and try again.");
    } finally {
      setSending(false);
    }
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  return (
    <>
      {/* Floating toggle */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-5 right-5 z-30 flex h-10 items-center gap-2 rounded-xl border border-border-strong bg-surface px-4 text-sm text-text transition-colors duration-150 ease-beam hover:bg-surface-2"
        >
          <BeamMark className="h-5 w-5" />
          Ask Beam
        </button>
      )}

      {/* Backdrop (mobile) */}
      <div
        onClick={() => setOpen(false)}
        className={`fixed inset-0 z-30 bg-black/40 transition-opacity duration-300 md:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        aria-hidden
      />

      {/* Panel */}
      <aside
        className={`fixed right-0 top-0 z-40 flex h-full w-full flex-col border-l border-border bg-surface transition-transform duration-300 ease-beam sm:w-[384px] ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
        aria-hidden={!open}
      >
        <div className="flex h-14 shrink-0 items-center gap-3 border-b border-border px-4">
          <BeamMark className="h-6 w-6" />
          <div>
            <div className="text-sm font-medium leading-5 text-text">Beam</div>
            <div className="text-xs leading-4 text-text-faint">
              sees your note &amp; todos for {dateLabel}
            </div>
          </div>
          <button
            onClick={() => setOpen(false)}
            aria-label="Close Beam"
            className="ml-auto flex h-8 w-8 items-center justify-center rounded-lg text-text-faint transition-colors duration-150 ease-beam hover:bg-surface-2 hover:text-text"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
          {messages.length === 0 && (
            <div className="rounded-xl rounded-bl-[4px] border border-border bg-bg px-3 py-2 text-sm leading-5 text-text-muted">
              I can see today&apos;s note and your todos. Ask what to focus
              on, how to break something down, or talk a problem through.
            </div>
          )}

          {messages.map((m) =>
            m.role === "user" ? (
              <div key={m.id} className="flex justify-end">
                <div className="max-w-[85%] whitespace-pre-wrap rounded-xl rounded-br-[4px] bg-surface-2 px-3 py-2 text-sm leading-5 text-text">
                  {m.content}
                </div>
              </div>
            ) : (
              <div key={m.id} className="flex justify-start">
                <div className="max-w-[92%] whitespace-pre-wrap rounded-xl rounded-bl-[4px] border border-border bg-bg px-3 py-2 text-sm leading-5 text-text">
                  {m.content}
                </div>
              </div>
            )
          )}

          {sending && (
            <div className="flex justify-start">
              <div className="flex h-9 items-center gap-1.5 rounded-xl rounded-bl-[4px] border border-border bg-bg px-3">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="h-1.5 w-1.5 rounded-full bg-text-faint"
                    style={{
                      animation: "caret-blink 1s ease-in-out infinite",
                      animationDelay: `${i * 0.18}s`,
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          {error && (
            <p className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-sm leading-5 text-danger">
              {error}
            </p>
          )}

          <div ref={endRef} />
        </div>

        <div className="shrink-0 border-t border-border p-3">
          <div className="flex items-end gap-2 rounded-2xl border border-border-strong bg-bg p-2 pl-3 transition-colors duration-150 ease-beam focus-within:border-accent-strong">
            <textarea
              ref={inputRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder="Ask about today"
              className="max-h-32 flex-1 resize-none bg-transparent py-1.5 text-sm leading-5 text-text outline-none placeholder:text-text-faint"
            />
            <button
              onClick={send}
              disabled={sending || !input.trim()}
              aria-label="Send"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded bg-text text-bg transition-opacity duration-150 ease-beam disabled:opacity-40"
            >
              <SendIcon className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-2 px-1 text-[11px] leading-4 text-text-faint">
            Beam can make mistakes. It only sees your own notes and todos.
          </p>
        </div>
      </aside>
    </>
  );
}
