"use client";

import { motion, AnimatePresence } from "motion/react";
import { Mic, Play, Pause, Trash2, Sparkles, Check } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  type Voice,
  useStore,
  useVoices,
} from "@/lib/store/LocalStore";
import { cn } from "@/lib/cn";

type Props = {
  selectedId?: string;
  onSelect?: (voice: Voice) => void;
  compact?: boolean;
  allowRemove?: boolean;
};

export function VoiceList({
  selectedId,
  onSelect,
  compact = false,
  allowRemove = true,
}: Props) {
  const voices = useVoices();
  const { removeVoice } = useStore();
  const [previewingId, setPreviewingId] = useState<string | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const grouped = useMemo(() => {
    const cloned = voices.filter((v) => v.source === "cloned");
    const library = voices.filter((v) => v.source === "library");
    return { cloned, library };
  }, [voices]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const togglePreview = (voice: Voice) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (previewingId === voice.id) {
      window.speechSynthesis.cancel();
      setPreviewingId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(
      `Hi, I'm ${voice.name}. ${voice.descriptor ?? "Pleased to meet you."} I'll be your co-presenter today.`,
    );
    u.pitch = voice.name.length % 2 === 0 ? 1.1 : 0.95;
    u.rate = 1.0;
    u.volume = 0.9;
    u.onend = () => setPreviewingId(null);
    utteranceRef.current = u;
    window.speechSynthesis.speak(u);
    setPreviewingId(voice.id);
  };

  if (voices.length === 0) {
    return (
      <p className="font-[family-name:var(--font-geist-mono)] text-[11px] uppercase tracking-[0.22em] text-[var(--color-text-tertiary)]">
        No voices yet. Clone one or seed the library.
      </p>
    );
  }

  return (
    <div className={cn("space-y-6", compact && "space-y-4")}>
      {grouped.cloned.length > 0 && (
        <Section
          title="Cloned"
          icon={<Sparkles className="size-3" />}
        >
          <div className={cn("grid gap-2", compact ? "grid-cols-1" : "sm:grid-cols-2")}>
            {grouped.cloned.map((voice, i) => (
              <VoiceCard
                key={voice.id}
                voice={voice}
                index={i}
                selected={selectedId === voice.id}
                onSelect={onSelect}
                onTogglePreview={togglePreview}
                isPreviewing={previewingId === voice.id}
                onRemove={allowRemove ? removeVoice : undefined}
                compact={compact}
              />
            ))}
          </div>
        </Section>
      )}
      {grouped.library.length > 0 && (
        <Section
          title="Library"
          icon={<Mic className="size-3" />}
          tourSelector="voice-library"
        >
          <div className={cn("grid gap-2", compact ? "grid-cols-1" : "sm:grid-cols-2")}>
            {grouped.library.map((voice, i) => (
              <VoiceCard
                key={voice.id}
                voice={voice}
                index={i}
                selected={selectedId === voice.id}
                onSelect={onSelect}
                onTogglePreview={togglePreview}
                isPreviewing={previewingId === voice.id}
                tourFirstPreview={i === 0}
                compact={compact}
              />
            ))}
          </div>
        </Section>
      )}
    </div>
  );
}

function Section({
  title,
  icon,
  children,
  tourSelector,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  tourSelector?: string;
}) {
  return (
    <div data-tour={tourSelector}>
      <h3 className="mb-3 inline-flex items-center gap-2 font-[family-name:var(--font-geist-mono)] text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--color-text-tertiary)]">
        {icon}
        {title}
      </h3>
      {children}
    </div>
  );
}

function VoiceCard({
  voice,
  index,
  selected,
  onSelect,
  onTogglePreview,
  isPreviewing,
  onRemove,
  tourFirstPreview = false,
  compact = false,
}: {
  voice: Voice;
  index: number;
  selected?: boolean;
  onSelect?: (v: Voice) => void;
  onTogglePreview: (v: Voice) => void;
  isPreviewing: boolean;
  onRemove?: (id: string) => void;
  tourFirstPreview?: boolean;
  compact?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.04, ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        "group relative overflow-hidden rounded border transition-colors",
        selected
          ? "border-[var(--color-accent)] bg-[var(--color-surface-2)]"
          : "border-[var(--color-line)] bg-[var(--color-surface)] hover:border-[var(--color-line-bright)] hover:bg-[var(--color-surface-2)]",
        compact ? "p-3" : "p-4",
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <button
            onClick={() => onTogglePreview(voice)}
            data-tour={tourFirstPreview ? "voice-first-preview" : undefined}
            className={cn(
              "grid size-9 shrink-0 place-items-center rounded border transition-colors",
              isPreviewing
                ? "border-[var(--color-accent)] bg-[var(--color-accent)] text-white"
                : "border-[var(--color-line-strong)] bg-[var(--color-bg)] text-[var(--color-text-primary)] hover:border-[var(--color-line-bright)]",
            )}
            aria-label={isPreviewing ? "Stop preview" : "Play preview"}
          >
            <AnimatePresence mode="wait">
              {isPreviewing ? (
                <motion.span
                  key="pause"
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.6, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <Pause className="size-3.5" />
                </motion.span>
              ) : (
                <motion.span
                  key="play"
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.6, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <Play className="ml-0.5 size-3.5" />
                </motion.span>
              )}
            </AnimatePresence>
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className="truncate text-sm font-semibold text-[var(--color-text-primary)]">
                {voice.name}
              </p>
              {voice.source === "cloned" ? (
                <span className="inline-flex items-center gap-1 rounded-sm border border-[var(--color-accent)] bg-[var(--color-accent)]/10 px-1.5 py-0.5 font-[family-name:var(--font-geist-mono)] text-[9px] font-semibold uppercase tracking-[0.18em] text-[var(--color-accent)]">
                  Cloned
                </span>
              ) : null}
            </div>
            {voice.descriptor ? (
              <p className="mt-0.5 truncate font-[family-name:var(--font-geist-mono)] text-[10px] uppercase tracking-[0.14em] text-[var(--color-text-tertiary)]">
                {voice.descriptor}
              </p>
            ) : null}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {onSelect ? (
            <button
              onClick={() => onSelect(voice)}
              className={cn(
                "inline-flex items-center gap-1 rounded border px-2.5 py-1 font-[family-name:var(--font-geist-mono)] text-[10px] font-semibold uppercase tracking-[0.14em] transition-colors",
                selected
                  ? "border-[var(--color-accent)] bg-[var(--color-accent)] text-white"
                  : "border-[var(--color-line-strong)] bg-[var(--color-bg)] text-[var(--color-text-primary)] hover:border-[var(--color-line-bright)]",
              )}
            >
              {selected ? (
                <>
                  <Check className="size-3" /> Picked
                </>
              ) : (
                "Use"
              )}
            </button>
          ) : null}
          {onRemove && voice.source === "cloned" ? (
            <button
              onClick={() => onRemove(voice.id)}
              className="grid size-8 place-items-center rounded text-[var(--color-text-tertiary)] opacity-0 transition-opacity hover:bg-[var(--color-bg)] hover:text-[var(--color-accent)] group-hover:opacity-100"
              aria-label="Remove voice"
            >
              <Trash2 className="size-3.5" />
            </button>
          ) : null}
        </div>
      </div>

      <AnimatePresence>
        {isPreviewing ? (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="mt-3 overflow-hidden"
          >
            <PreviewBars />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.div>
  );
}

function PreviewBars() {
  // Pre-compute deterministic-feeling but client-only random heights to avoid SSR hydration mismatch.
  const [seeds, setSeeds] = useState<number[]>([]);
  useEffect(() => {
    setSeeds(Array.from({ length: 28 }).map(() => 10 + Math.random() * 20));
  }, []);

  return (
    <div className="flex h-6 items-end gap-[3px]">
      {seeds.map((h, i) => (
        <motion.span
          key={i}
          className="block w-[3px] bg-[var(--color-accent)]"
          initial={{ height: 6 }}
          animate={{ height: [6, h, 6] }}
          transition={{
            duration: 0.7 + (i % 5) * 0.12,
            repeat: Infinity,
            delay: i * 0.03,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}
