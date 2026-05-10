"use client";

import { motion, AnimatePresence } from "motion/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowRight,
  FileText,
  Projector,
  Send,
  X,
  Upload,
} from "lucide-react";
import { useStore } from "@/lib/store/LocalStore";
import { Button } from "@/components/ui/button";

type Props = {
  /** Tone/accent for the launching button (matches the host page). */
  tone: "voice" | "video";
  /** ID of the voice or video pre-selected on this page (passed to display). */
  presenterId?: string;
};

const accentMap = {
  voice: { color: "#FF9166", label: "VOICE" },
  video: { color: "#7B8CFF", label: "VIDEO" },
};

/**
 * SendPitchToScreen — bridges Voice / Video assistant pages to the pitch
 * display flow. Click → list of saved pitches → pick → display with the
 * selected voice/video as the presenter.
 */
export function SendPitchToScreen({ tone, presenterId }: Props) {
  const router = useRouter();
  const { sessions } = useStore();
  const [open, setOpen] = useState(false);
  const accent = accentMap[tone];
  const ready = sessions.filter((s) => s.status === "ready" && s.generatedPitch);

  function go(pitchId: string) {
    const params = new URLSearchParams();
    params.set("mode", tone);
    if (presenterId) {
      params.set(tone === "voice" ? "voiceId" : "videoId", presenterId);
    }
    router.push(`/pitch/display/${pitchId}?${params.toString()}`);
  }

  return (
    <>
      <Button
        onClick={() => setOpen(true)}
        variant="outline"
        size="lg"
        className="gap-2"
        style={{ borderColor: accent.color, color: accent.color }}
      >
        <Projector className="size-4" />
        Send a pitch to screen
      </Button>

      <AnimatePresence>
        {open ? (
          <motion.div
            key="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-50 grid place-items-center bg-black/70 px-4 backdrop-blur-sm"
          >
            <motion.div
              key="dialog"
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="surface w-full max-w-xl rounded-[var(--radius-card)] p-8"
            >
              <div className="mb-6 flex items-center justify-between">
                <span
                  className="font-[family-name:var(--font-geist-mono)] text-[10px] font-semibold uppercase tracking-[0.22em]"
                  style={{ color: accent.color }}
                >
                  <span
                    className="mr-2 inline-block rounded-full"
                    style={{
                      width: 6,
                      height: 6,
                      background: accent.color,
                      boxShadow: `0 0 12px ${accent.color}`,
                    }}
                  />
                  Send pitch · {accent.label}
                </span>
                <button
                  onClick={() => setOpen(false)}
                  aria-label="Close"
                  className="grid size-8 place-items-center rounded text-[var(--color-text-tertiary)] hover:bg-[var(--color-surface-2)] hover:text-[var(--color-text-primary)]"
                >
                  <X className="size-4" />
                </button>
              </div>

              <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight">
                Pick a pitch to project
              </h2>
              <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                It will be displayed using the {accent.label.toLowerCase()} you
                have selected on this page.
              </p>

              {ready.length === 0 ? (
                <div className="mt-6 rounded border border-[var(--color-line-strong)] bg-[var(--color-bg)] p-6 text-center">
                  <FileText className="mx-auto size-8 text-[var(--color-text-tertiary)]" />
                  <p className="mt-3 text-sm font-semibold">
                    No saved pitches yet
                  </p>
                  <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                    <Button
                      onClick={() => router.push("/pitch")}
                      variant="primary"
                      size="sm"
                    >
                      Create a pitch <ArrowRight className="size-3.5" />
                    </Button>
                    <Button
                      onClick={() => router.push("/pitch")}
                      variant="outline"
                      size="sm"
                    >
                      <Upload className="size-3.5" /> Upload a pitch
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="mt-5 space-y-2">
                  {ready.map((s) => {
                    const date = new Date(s.createdAt).toLocaleDateString();
                    const firstLine =
                      s.generatedPitch
                        ?.split(/\n+/)
                        .find(
                          (line) => line.trim() && !line.startsWith("##"),
                        ) ?? "";
                    return (
                      <button
                        key={s.id}
                        onClick={() => go(s.id)}
                        className="flex w-full items-center justify-between gap-3 rounded border border-[var(--color-line)] bg-[var(--color-surface)] p-3 text-left transition-colors hover:border-[var(--color-line-bright)]"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-[var(--color-text-primary)]">
                            {s.title ?? firstLine.slice(0, 60) ?? "Untitled"}
                          </p>
                          <p className="mt-0.5 font-[family-name:var(--font-geist-mono)] text-[10px] uppercase tracking-[0.18em] text-[var(--color-text-tertiary)]">
                            {date}
                          </p>
                        </div>
                        <Send
                          className="size-4 shrink-0"
                          style={{ color: accent.color }}
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
