"use client";

import { motion, AnimatePresence } from "motion/react";
import { useDropzone } from "react-dropzone";
import {
  ArrowRight,
  FileText,
  Upload,
  X,
  Loader2,
  Projector,
} from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store/LocalStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/cn";

const MAX_SIZE = 5 * 1024 * 1024;

/**
 * PitchUploadDialog — upload an already-finished pitch (markdown/text) and
 * skip the AI generation. Creates a session immediately and lets you jump
 * straight to display mode.
 */
export function PitchUploadDialog({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const { createSession, setSessionPitch } = useStore();
  const [stage, setStage] = useState<"upload" | "review" | "naming" | "saving">(
    "upload",
  );
  const [content, setContent] = useState("");
  const [fileName, setFileName] = useState("");
  const [title, setTitle] = useState("");
  const [error, setError] = useState<string | null>(null);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      "text/markdown": [".md"],
      "text/plain": [".txt"],
      "application/json": [".json"],
    },
    maxSize: MAX_SIZE,
    multiple: false,
    onDrop: async (accepted, rejected) => {
      setError(null);
      if (rejected.length) {
        setError(rejected[0].errors[0]?.message ?? "File rejected");
        return;
      }
      const file = accepted[0];
      if (!file) return;
      try {
        const text = await file.text();
        if (!text.trim()) {
          setError("File is empty.");
          return;
        }
        setContent(text);
        setFileName(file.name);
        setTitle(file.name.replace(/\.(md|txt|json)$/i, ""));
        setStage("review");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not read file");
      }
    },
  });

  function saveAndOpen(target: "edit" | "display") {
    setStage("saving");
    const session = createSession({ title: title.trim() || fileName });
    setSessionPitch(session.id, content);
    setTimeout(() => {
      if (target === "display") {
        router.push(`/pitch/display/${session.id}`);
      } else {
        router.push(`/pitch/edit/${session.id}`);
      }
    }, 200);
  }

  return (
    <AnimatePresence>
      <motion.div
        key="overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 z-50 grid place-items-center bg-black/70 px-4 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          key="dialog"
          initial={{ opacity: 0, y: 20, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.96 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          onClick={(e) => e.stopPropagation()}
          className="surface relative w-full max-w-xl rounded-[var(--radius-card)] p-8"
        >
          <div className="mb-6 flex items-center justify-between">
            <span className="font-[family-name:var(--font-geist-mono)] text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--color-text-tertiary)]">
              <span
                className="rec-dot mr-2 inline-block"
                style={{ width: 5, height: 5 }}
              />
              Upload Pitch
            </span>
            <button
              onClick={onClose}
              aria-label="Close"
              className="grid size-8 place-items-center rounded text-[var(--color-text-tertiary)] hover:bg-[var(--color-surface-2)] hover:text-[var(--color-text-primary)]"
            >
              <X className="size-4" />
            </button>
          </div>

          {stage === "upload" && (
            <>
              <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight">
                Upload a finished pitch
              </h2>
              <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                Have a pitch already written? Drop it in and we'll set it up
                for display — no editing, no questions.
              </p>

              <div
                {...getRootProps({
                  className: cn(
                    "mt-6 cursor-pointer rounded-lg border-2 border-dashed px-8 py-10 text-center transition-colors",
                    isDragActive
                      ? "border-[var(--color-accent)] bg-[var(--color-surface-2)]"
                      : "border-[var(--color-line-strong)] bg-[var(--color-surface-2)]/40 hover:border-[var(--color-accent)] hover:bg-[var(--color-surface-2)]",
                  ),
                })}
              >
                <input {...getInputProps()} />
                <Upload className="mx-auto size-8 text-[var(--color-text-tertiary)]" />
                <p className="mt-3 text-sm font-semibold text-[var(--color-text-primary)]">
                  Drop a .md, .txt, or .json file
                </p>
                <p className="mt-1 font-[family-name:var(--font-geist-mono)] text-[10px] uppercase tracking-[0.22em] text-[var(--color-text-tertiary)]">
                  or click to choose · 5 MB max
                </p>
              </div>

              {error ? (
                <p className="mt-3 text-xs text-[var(--color-accent)]">
                  {error}
                </p>
              ) : null}
            </>
          )}

          {stage === "review" && (
            <>
              <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight">
                Looks good?
              </h2>
              <div className="mt-3 inline-flex items-center gap-2 rounded border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-3 py-1.5 text-xs">
                <FileText className="size-3.5 text-[var(--color-accent)]" />
                <span className="font-semibold">{fileName}</span>
                <span className="text-[var(--color-text-tertiary)]">·</span>
                <span className="text-[var(--color-text-tertiary)]">
                  {content.length.toLocaleString()} chars
                </span>
              </div>
              <pre className="mt-4 max-h-[240px] overflow-auto rounded border border-[var(--color-line)] bg-[var(--color-bg)] p-4 text-[12px] leading-relaxed text-[var(--color-text-secondary)]">
                {content.slice(0, 1200)}
                {content.length > 1200 ? "\n…" : ""}
              </pre>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Button onClick={() => setStage("naming")} variant="primary">
                  Continue <ArrowRight className="size-4" />
                </Button>
                <Button
                  onClick={() => {
                    setContent("");
                    setFileName("");
                    setStage("upload");
                  }}
                  variant="ghost"
                >
                  Replace
                </Button>
              </div>
            </>
          )}

          {stage === "naming" && (
            <>
              <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight">
                Name this pitch
              </h2>
              <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                For your earlier-pitches list.
              </p>
              <Input
                autoFocus
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Series A — Demo Day"
                className="mt-4"
              />
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <Button
                  onClick={() => saveAndOpen("display")}
                  variant="primary"
                  className="gap-1.5"
                >
                  <Projector className="size-4" /> Save & display
                </Button>
                <Button onClick={() => saveAndOpen("edit")} variant="outline">
                  Save to edit later
                </Button>
                <Button onClick={() => setStage("review")} variant="ghost">
                  Back
                </Button>
              </div>
            </>
          )}

          {stage === "saving" && (
            <div className="grid place-items-center py-16">
              <div className="flex items-center gap-3 font-[family-name:var(--font-geist-mono)] text-[11px] uppercase tracking-[0.22em] text-[var(--color-text-secondary)]">
                <Loader2 className="size-4 animate-spin text-[var(--color-accent)]" />
                Saving…
              </div>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
