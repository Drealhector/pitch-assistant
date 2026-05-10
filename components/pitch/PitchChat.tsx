"use client";

import { motion, AnimatePresence } from "motion/react";
import {
  ArrowUp,
  Square,
  MessageSquare,
  Wand2,
} from "lucide-react";
import { useEffect, useRef, useState, useMemo } from "react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";
import { QuestionCounter } from "./QuestionCounter";
import { UploadDock, type PendingMaterial } from "./UploadDock";
import { useStreamingChat } from "@/hooks/useStreamingChat";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  materials?: PendingMaterial[];
};

type Props = {
  questionsAsked: number;
  initialMessage?: Message | null;
  onIncrementQuestions: () => void;
  onReadyToGenerate: (data: {
    history: Message[];
    materials: PendingMaterial[];
  }) => void;
};

export function PitchChat({
  questionsAsked,
  onIncrementQuestions,
  onReadyToGenerate,
}: Props) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [pending, setPending] = useState<PendingMaterial[]>([]);
  const [input, setInput] = useState("");
  const [readyToGenerate, setReadyToGenerate] = useState(false);
  const [composerFocused, setComposerFocused] = useState(false);
  const allMaterials = useRef<PendingMaterial[]>([]);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const initialFetchedRef = useRef(false);

  const chat = useStreamingChat();

  useEffect(() => {
    if (!scrollerRef.current) return;
    scrollerRef.current.scrollTo({
      top: scrollerRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, chat.text]);

  useEffect(() => {
    if (chat.readyToGenerate) setReadyToGenerate(true);
  }, [chat.readyToGenerate]);

  useEffect(() => {
    if (initialFetchedRef.current) return;
    initialFetchedRef.current = true;
    void streamAssistant([], allMaterials.current);
  }, []);

  async function streamAssistant(
    history: Message[],
    materials: PendingMaterial[],
  ) {
    try {
      const text = await chat.stream("/api/pitch/chat", {
        questionsAsked,
        history: history.map((m) => ({ role: m.role, content: m.content })),
        materials: materials.map((m) => ({
          name: m.name,
          kind: m.kind,
          content: m.content,
        })),
      });

      const assistantMsg: Message = {
        id: `m_${Math.random().toString(36).slice(2, 10)}`,
        role: "assistant",
        content: text,
      };
      setMessages((prev) => [...prev, assistantMsg]);
      onIncrementQuestions();
      chat.reset();
    } catch (err) {
      console.error(err);
    }
  }

  async function handleSend() {
    if (chat.isStreaming) return;
    const trimmed = input.trim();
    if (!trimmed && pending.length === 0) return;

    const userMsg: Message = {
      id: `m_${Math.random().toString(36).slice(2, 10)}`,
      role: "user",
      content: trimmed || "(uploaded materials)",
      materials: pending,
    };

    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    allMaterials.current = [...allMaterials.current, ...pending];
    setPending([]);
    setInput("");

    if (questionsAsked >= 10) {
      setReadyToGenerate(true);
      return;
    }

    await streamAssistant(newHistory, allMaterials.current);
  }

  const canGenerate = useMemo(
    () => readyToGenerate || questionsAsked >= 5,
    [readyToGenerate, questionsAsked],
  );

  function handleGenerate() {
    onReadyToGenerate({
      history: messages,
      materials: allMaterials.current,
    });
  }

  return (
    <div className="mx-auto flex h-[calc(100dvh-100px)] w-full max-w-3xl flex-col">
      {/* Top bar */}
      <div className="flex items-center justify-between gap-3 px-1 pb-4">
        <QuestionCounter asked={questionsAsked} />
        <AnimatePresence>
          {canGenerate ? (
            <motion.div
              initial={{ opacity: 0, x: 8, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ type: "spring", stiffness: 400, damping: 28 }}
            >
              <Button
                onClick={handleGenerate}
                variant="primary"
                size="sm"
                className="gap-1.5"
              >
                <Wand2 className="size-3.5" />
                Generate Pitch
              </Button>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      {/* Messages scroller */}
      <div
        ref={scrollerRef}
        className="surface relative flex-1 overflow-hidden rounded-[var(--radius-card)]"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-12"
          style={{
            background:
              "linear-gradient(180deg, var(--color-surface) 0%, transparent 100%)",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-12"
          style={{
            background:
              "linear-gradient(0deg, var(--color-surface) 0%, transparent 100%)",
          }}
        />

        <div className="h-full space-y-5 overflow-y-auto px-5 py-7 sm:px-7">
          {messages.length === 0 && !chat.isStreaming ? <WarmingUp /> : null}

          {messages.map((m, i) => (
            <Bubble key={m.id} message={m} delay={i * 0.02} />
          ))}

          {chat.isStreaming ? (
            <Bubble
              message={{
                id: "streaming",
                role: "assistant",
                content: chat.text || "",
              }}
              isStreaming
            />
          ) : null}

          {chat.error ? (
            <div className="rounded border border-[var(--color-accent-dim)] bg-[var(--color-accent-dim)]/15 px-3 py-2 text-xs text-[var(--color-accent)]">
              {chat.error}
            </div>
          ) : null}
        </div>
      </div>

      {/* Composer */}
      <div className="mt-4 space-y-3">
        <UploadDock
          pending={pending}
          onAdd={(m) => setPending((prev) => [...prev, m])}
          onRemove={(id) =>
            setPending((prev) => prev.filter((m) => m.id !== id))
          }
        />

        <div
          className={cn(
            "relative flex items-end gap-2 rounded-[var(--radius-card)] p-2.5 transition-colors",
            "bg-[var(--color-surface)]",
            composerFocused
              ? "border-2 border-[var(--color-accent)]"
              : "border-2 border-[var(--color-line-strong)]",
          )}
        >
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onFocus={() => setComposerFocused(true)}
            onBlur={() => setComposerFocused(false)}
            placeholder="Type your answer…"
            rows={1}
            className="min-h-[44px] flex-1 resize-none border-0 bg-transparent px-3 py-3 text-[15px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-tertiary)] shadow-none focus:outline-none"
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
          />
          {chat.isStreaming ? (
            <button
              onClick={chat.stop}
              className="grid size-11 shrink-0 place-items-center rounded border border-[var(--color-line-strong)] bg-[var(--color-bg)] text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-line-bright)]"
              aria-label="Stop"
            >
              <Square className="size-4 fill-current" />
            </button>
          ) : (
            <motion.button
              onClick={handleSend}
              disabled={!input.trim() && pending.length === 0}
              whileTap={{ scale: 0.93 }}
              className={cn(
                "grid size-11 shrink-0 place-items-center rounded transition-colors",
                input.trim() || pending.length > 0
                  ? "bg-[var(--color-accent)] text-white hover:bg-[var(--color-accent-hover)]"
                  : "border border-[var(--color-line)] bg-[var(--color-bg)] text-[var(--color-text-muted)]",
              )}
              aria-label="Send"
            >
              <ArrowUp className="size-5" strokeWidth={2.6} />
            </motion.button>
          )}
        </div>
      </div>
    </div>
  );
}

function WarmingUp() {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <span className="grid size-12 place-items-center rounded border border-[var(--color-line-strong)] bg-[var(--color-bg)]">
        <MessageSquare className="size-5 text-[var(--color-text-tertiary)]" />
      </span>
      <p className="mt-4 font-[family-name:var(--font-geist-mono)] text-[11px] uppercase tracking-[0.22em] text-[var(--color-text-tertiary)]">
        Warming up…
      </p>
    </div>
  );
}

function Bubble({
  message,
  isStreaming,
  delay = 0,
}: {
  message: Message;
  isStreaming?: boolean;
  delay?: number;
}) {
  const isUser = message.role === "user";
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: [0.16, 1, 0.3, 1] }}
      className={cn("flex w-full", isUser ? "justify-end" : "justify-start")}
    >
      <div
        className={cn(
          "relative max-w-[85%] rounded px-4 py-3 text-[15px] leading-relaxed",
          isUser
            ? "bg-[var(--color-accent)] text-white"
            : "border border-[var(--color-line-strong)] bg-[var(--color-bg)] text-[var(--color-text-primary)]",
        )}
      >
        {!isUser ? (
          <div className="mb-1.5 inline-flex items-center gap-1.5 font-[family-name:var(--font-geist-mono)] text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--color-text-tertiary)]">
            <span className="rec-dot" style={{ width: 5, height: 5 }} />
            Pitch coach
          </div>
        ) : null}

        <p className="whitespace-pre-wrap">
          {message.content}
          {isStreaming ? <TypingCaret /> : null}
        </p>

        {message.materials && message.materials.length > 0 ? (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {message.materials.map((m) => (
              <span
                key={m.id}
                className="inline-flex items-center gap-1 rounded-sm bg-black/25 px-2 py-0.5 text-[10px] font-medium text-white/95"
              >
                {m.name}
              </span>
            ))}
          </div>
        ) : null}
      </div>
    </motion.div>
  );
}

function TypingCaret() {
  return (
    <motion.span
      animate={{ opacity: [1, 0.2, 1] }}
      transition={{ duration: 0.8, repeat: Infinity, ease: "easeInOut" }}
      className="ml-0.5 inline-block h-4 w-[3px] -mb-0.5 rounded-sm bg-[var(--color-accent)] align-baseline"
    />
  );
}
