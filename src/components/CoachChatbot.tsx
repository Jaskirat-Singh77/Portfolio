"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Headphones,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import {
  askCoach,
  COACH_STARTER_PROMPTS,
  CoachAction,
} from "@/lib/coachEngine";
import { useDialogFocus } from "@/lib/useDialogFocus";

interface ChatMessage {
  id: number;
  role: "coach" | "user";
  tag?: string;
  text: string;
  actions?: CoachAction[];
  suggestions?: string[];
}

export interface CoachChatbotProps {
  open: boolean;
  initialPrompt: { id: number; text: string } | null;
  onClose: () => void;
  onExecuteAction: (action: CoachAction) => void;
}

const WELCOME_MESSAGE: ChatMessage = {
  id: 0,
  role: "coach",
  tag: "HEAD COACH // SIDELINE MIC",
  text: "Timeout! I'm Coach — ask me anything about Jaskirat's systems, project trade-offs, internship numbers, MLH wins, tech stack, or how to control the 3D court. Every answer includes one-click plays to jump straight there.",
  actions: [
    { label: "Start Full Match Tour", kind: "tour" },
    { label: "Call the Referee", kind: "referee" },
  ],
  suggestions: COACH_STARTER_PROMPTS,
};

export function CoachChatbot({
  open,
  initialPrompt,
  onClose,
  onExecuteAction,
}: CoachChatbotProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const msgSeqRef = useRef(1);
  const lastPromptIdRef = useRef<number | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const timerRef = useRef<number | null>(null);

  useDialogFocus({
    open,
    containerRef: panelRef,
    initialFocusRef: inputRef,
    onClose,
    trapFocus: false,
  });

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      const el = e.target as HTMLElement | null;
      if (el?.closest("[data-coach-root], [data-coach-toggle]")) return;
      onClose();
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open, onClose]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, thinking]);

  const sendQuestion = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;

    const userId = msgSeqRef.current++;
    setMessages((prev) => [
      ...prev,
      { id: userId, role: "user", text: trimmed },
    ]);
    setInput("");
    setThinking(true);

    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      const reply = askCoach(trimmed);
      const botId = msgSeqRef.current++;
      setMessages((prev) => [
        ...prev,
        {
          id: botId,
          role: "coach",
          tag: reply.tag,
          text: reply.text,
          actions: reply.actions,
          suggestions: reply.suggestions,
        },
      ]);
      setThinking(false);
    }, 240);
  };

  // Support hand-off prompt from "Ask Coach" inside DeepDiveSheet
  useEffect(() => {
    if (
      open &&
      initialPrompt &&
      lastPromptIdRef.current !== initialPrompt.id
    ) {
      lastPromptIdRef.current = initialPrompt.id;
      const t = window.setTimeout(() => {
        sendQuestion(initialPrompt.text);
      }, 120);
      return () => window.clearTimeout(t);
    }
  }, [open, initialPrompt]);

  const handleReset = () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    setThinking(false);
    setMessages([WELCOME_MESSAGE]);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          ref={panelRef}
          tabIndex={-1}
          initial={{ opacity: 0, x: -18, y: 8 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          exit={{ opacity: 0, x: -14, y: 6 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          role="dialog"
          aria-labelledby="coach-dialog-title"
          data-coach-root=""
          className="clipboard-surface fixed bottom-20 left-3 z-50 flex h-[62vh] max-h-[540px] w-[calc(100vw-1.5rem)] max-w-[380px] flex-col overflow-hidden rounded-[24px] border will-change-transform sm:bottom-24 sm:left-5"
          style={{ borderColor: "var(--border-strong)" }}
        >
          {/* Coach Header */}
          <div
            className="flex shrink-0 items-center justify-between gap-2 border-b px-4 py-3.5"
            style={{
              borderColor: "var(--border)",
              background:
                "linear-gradient(135deg, var(--accent-soft), var(--card-sub))",
            }}
          >
            <div className="flex items-center gap-2.5">
              <div
                className="flex h-9 w-9 items-center justify-center rounded-2xl border"
                style={{
                  background: "var(--chip-bg)",
                  borderColor: "var(--border-strong)",
                  color: "var(--accent-text)",
                }}
              >
                <Headphones className="h-4 w-4" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span
                    id="coach-dialog-title"
                    className="font-display text-sm font-bold"
                    style={{ color: "var(--ink)" }}
                  >
                    Coach AI
                  </span>
                  <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                </div>
                <div
                  className="font-mono text-[11px] uppercase tracking-wider"
                  style={{ color: "var(--muted)" }}
                >
                  Tactical Timeout · Live Guide
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleReset}
                title="Reset Coach Conversation"
                aria-label="Reset chat"
                className="flex h-7 w-7 items-center justify-center rounded-full transition hover:bg-[var(--btn-hover)] cursor-pointer"
                style={{ color: "var(--muted)" }}
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close Coach chat"
                className="flex h-7 w-7 items-center justify-center rounded-full transition hover:bg-[var(--btn-hover)] cursor-pointer"
                style={{ color: "var(--ink)" }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Conversation Scroll Area */}
          <div className="smooth-scroll flex-1 space-y-3 px-4 py-3.5">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className="max-w-[92%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed"
                  style={
                    msg.role === "user"
                      ? {
                          background:
                            "linear-gradient(135deg, var(--accent), var(--accent-2))",
                          color: "var(--accent-ink)",
                          fontWeight: 600,
                        }
                      : {
                          background: "var(--card-sub)",
                          border: "1px solid var(--border)",
                          color: "var(--ink)",
                        }
                  }
                >
                  {msg.role === "coach" && msg.tag && (
                    <div
                      className="mb-1.5 font-mono text-[11px] font-bold tracking-wider"
                      style={{ color: "var(--accent-2-text)" }}
                    >
                      {msg.tag}
                    </div>
                  )}
                  <div className="whitespace-pre-line">{msg.text}</div>
                </div>

                {/* Action Playbook Chips */}
                {msg.actions && msg.actions.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {msg.actions.map((act) => (
                      <button
                        key={act.label}
                        type="button"
                        onClick={() => onExecuteAction(act)}
                        className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-mono text-[10px] font-bold transition hover:scale-[1.03] cursor-pointer"
                        style={{
                          background: "var(--accent-soft)",
                          borderColor: "var(--border-strong)",
                          color: "var(--accent-2-text)",
                        }}
                      >
                        <span>{act.label}</span>
                        <ArrowUpRight className="h-3 w-3" />
                      </button>
                    ))}
                  </div>
                )}

                {/* Follow-up Prompt Suggestions */}
                {msg.id === messages[messages.length - 1]?.id &&
                  !thinking &&
                  msg.suggestions &&
                  msg.suggestions.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {msg.suggestions.map((sug) => (
                        <button
                          key={sug}
                          type="button"
                          onClick={() => sendQuestion(sug)}
                          className="rounded-full border px-2.5 py-1 font-mono text-[11px] transition hover:bg-[var(--btn-hover)] cursor-pointer"
                          style={{
                            borderColor: "var(--border)",
                            color: "var(--muted)",
                          }}
                        >
                          {sug}
                        </button>
                      ))}
                    </div>
                  )}
              </div>
            ))}

            {thinking && (
              <div
                className="inline-flex items-center gap-1.5 rounded-2xl border px-3 py-2 font-mono text-[10px]"
                style={{
                  background: "var(--card-sub)",
                  borderColor: "var(--border)",
                  color: "var(--accent-2-text)",
                }}
              >
                <Sparkles className="h-3 w-3 animate-pulse" />
                <span>Coach is diagramming play...</span>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendQuestion(input);
            }}
            className="flex shrink-0 items-center gap-2 border-t p-3"
            style={{
              borderColor: "var(--border)",
              background: "var(--card-sub)",
            }}
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask Coach about projects, skills, stats..."
              className="flow-input min-w-0 flex-1 rounded-xl px-3 py-2 text-xs"
            />
            <button
              type="submit"
              aria-label="Send message to Coach"
              className="accent-btn flex h-9 w-9 shrink-0 items-center justify-center rounded-xl cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
