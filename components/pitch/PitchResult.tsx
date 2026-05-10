"use client";

import { motion } from "motion/react";
import Link from "next/link";
import {
  Copy,
  Download,
  RotateCcw,
  Check,
  Projector,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useStreamingChat } from "@/hooks/useStreamingChat";
import { useStore } from "@/lib/store/LocalStore";
import { type PendingMaterial } from "./UploadDock";

type Message = { role: "user" | "assistant"; content: string };

type Props = {
  sessionId: string;
  history: Message[];
  materials: PendingMaterial[];
  onRestart: () => void;
};

export function PitchResult({
  sessionId,
  history,
  materials,
  onRestart,
}: Props) {
  const stream = useStreamingChat();
  const { setSessionPitch } = useStore();
  const [copied, setCopied] = useState(false);
  const startedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    void stream.stream(
      "/api/pitch/generate",
      {
        history: history.map((m) => ({ role: m.role, content: m.content })),
        materials: materials.map((m) => ({
          name: m.name,
          kind: m.kind,
          content: m.content,
        })),
      },
      {
        onComplete: (text) => {
          if (text.trim()) setSessionPitch(sessionId, text);
        },
      },
    );
  }, [history, materials, stream, sessionId, setSessionPitch]);

  function handleCopy() {
    navigator.clipboard.writeText(stream.text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    });
  }

  function handleDownload() {
    const blob = new Blob([stream.text], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pitch-${Date.now()}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="mx-auto w-full max-w-3xl"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-2 font-[family-name:var(--font-geist-mono)] text-[10px] font-semibold tracking-[0.22em] text-[var(--color-text-tertiary)] uppercase">
            <span className="rec-dot" style={{ width: 5, height: 5 }} />
            {stream.isStreaming ? "Generating" : "Ready"}
          </span>
          <h1 className="mt-3 font-[family-name:var(--font-geist-mono)] text-3xl font-semibold tracking-[-0.02em] sm:text-4xl text-[var(--color-text-primary)]">
            Your pitch
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            asChild
            variant="primary"
            size="sm"
            disabled={stream.isStreaming || !stream.text}
            ripple={false}
          >
            <Link href={`/pitch/display/${sessionId}`}>
              <Projector className="size-4" /> Project
            </Link>
          </Button>
          <Button
            onClick={handleCopy}
            variant="outline"
            size="sm"
            disabled={stream.isStreaming}
          >
            {copied ? (
              <>
                <Check className="size-4" /> Copied
              </>
            ) : (
              <>
                <Copy className="size-4" /> Copy
              </>
            )}
          </Button>
          <Button
            onClick={handleDownload}
            variant="outline"
            size="sm"
            disabled={stream.isStreaming || !stream.text}
          >
            <Download className="size-4" /> Download
          </Button>
          <Button onClick={onRestart} variant="ghost" size="sm">
            <RotateCcw className="size-4" /> Start over
          </Button>
        </div>
      </div>

      <div className="surface relative overflow-hidden rounded-[var(--radius-card)]">
        <div className="prose prose-invert max-w-none p-8 sm:p-10">
          <PitchMarkdown
            text={stream.text}
            isStreaming={stream.isStreaming}
            error={stream.error}
          />
        </div>
      </div>
    </motion.div>
  );
}

function PitchMarkdown({
  text,
  isStreaming,
  error,
}: {
  text: string;
  isStreaming: boolean;
  error: string | null;
}) {
  if (error) {
    return (
      <p className="text-sm text-[var(--color-accent)]">
        Generation failed: {error}
      </p>
    );
  }

  if (!text && isStreaming) {
    return (
      <p className="font-[family-name:var(--font-geist-mono)] text-[11px] uppercase tracking-[0.22em] text-[var(--color-text-tertiary)]">
        Reading conversation and materials…
      </p>
    );
  }

  const blocks = text.split(/\n\n+/);
  return (
    <>
      {blocks.map((block, i) => {
        const headingMatch = block.match(/^##\s+(.+)$/m);
        if (headingMatch) {
          const heading = headingMatch[1].trim();
          const rest = block.replace(/^##\s+.+$/m, "").trim();
          return (
            <div key={i} className="mb-6">
              <h2 className="mt-0 mb-2 font-[family-name:var(--font-geist-mono)] text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--color-accent)]">
                {heading}
              </h2>
              {rest ? (
                <p className="m-0 whitespace-pre-wrap leading-relaxed text-[var(--color-text-primary)]">
                  {rest}
                </p>
              ) : null}
            </div>
          );
        }
        return (
          <p
            key={i}
            className="mb-4 whitespace-pre-wrap leading-relaxed text-[var(--color-text-primary)]"
          >
            {block}
          </p>
        );
      })}
      {isStreaming ? (
        <span className="ml-0.5 inline-block h-4 w-[3px] -mb-0.5 align-baseline bg-[var(--color-accent)]" />
      ) : null}
    </>
  );
}
