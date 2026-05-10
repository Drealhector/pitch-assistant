"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useSpring } from "motion/react";
import { MousePointer2, X } from "lucide-react";
import { type TourStep } from "@/hooks/useTourGuide";
import { cn } from "@/lib/cn";

type Props = {
  step: TourStep | null;
  isPlaying: boolean;
  isFinished: boolean;
  currentIndex: number;
  totalSteps: number;
  onAdvance: () => void;
  onSkip: () => void;
  onRestart: () => void;
};

type TargetRect = {
  top: number;
  left: number;
  width: number;
  height: number;
} | null;

export function TourGuideCursor({
  step,
  isPlaying,
  isFinished,
  currentIndex,
  totalSteps,
  onAdvance,
  onSkip,
  onRestart,
}: Props) {
  const [target, setTarget] = useState<TargetRect>(null);
  const [clickPulse, setClickPulse] = useState<{ x: number; y: number; key: number } | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const x = useSpring(0, { stiffness: 220, damping: 28, mass: 0.8 });
  const y = useSpring(0, { stiffness: 220, damping: 28, mass: 0.8 });

  useEffect(() => {
    if (!step) {
      setTarget(null);
      return;
    }
    const updateRect = () => {
      if (!step.targetSelector) {
        setTarget({
          top: window.innerHeight * 0.45,
          left: window.innerWidth * 0.5 - 90,
          width: 180,
          height: 80,
        });
        return;
      }
      const el = document.querySelector(step.targetSelector);
      if (!el) {
        setTarget(null);
        return;
      }
      const r = el.getBoundingClientRect();
      setTarget({ top: r.top, left: r.left, width: r.width, height: r.height });
    };
    updateRect();
    window.addEventListener("resize", updateRect);
    window.addEventListener("scroll", updateRect, true);
    const interval = setInterval(updateRect, 500);
    return () => {
      window.removeEventListener("resize", updateRect);
      window.removeEventListener("scroll", updateRect, true);
      clearInterval(interval);
    };
  }, [step]);

  useEffect(() => {
    if (!target) return;
    const targetX = target.left + target.width * 0.5;
    const targetY = target.top + target.height * 0.5;
    x.set(targetX);
    y.set(targetY);

    if (step?.action === "click") {
      const t = setTimeout(() => {
        setClickPulse({ x: targetX, y: targetY, key: Date.now() });
      }, (step.holdMs ?? 4000) / 2);
      return () => clearTimeout(t);
    }
  }, [target, step, x, y]);

  useEffect(() => {
    if (!step || !isPlaying || typeof window === "undefined") return;
    if (!("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(step.message);
      u.rate = 1.05;
      u.pitch = 1.0;
      u.volume = 0.85;
      utteranceRef.current = u;
      window.speechSynthesis.speak(u);
    } catch {
      /* ignore */
    }
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [step, isPlaying]);

  if (isFinished) {
    return (
      <button
        onClick={onRestart}
        className="fixed bottom-6 right-6 z-50 inline-flex items-center gap-2 rounded border border-[var(--color-line-strong)] bg-[var(--color-surface)] px-3 py-2 font-[family-name:var(--font-geist-mono)] text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-accent)]"
        aria-label="Replay tour"
      >
        <MousePointer2 className="size-3.5" />
        Replay tour
      </button>
    );
  }

  if (!isPlaying || !step || !target) return null;

  return (
    <>
      {step.targetSelector ? (
        <HighlightOverlay rect={target} mode={step.highlight ?? "pulse"} />
      ) : null}

      <AnimatePresence>
        {clickPulse ? (
          <motion.div
            key={clickPulse.key}
            initial={{ scale: 0.6, opacity: 0.9 }}
            animate={{ scale: 2.4, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            onAnimationComplete={() => setClickPulse(null)}
            className="pointer-events-none fixed -ml-6 -mt-6 size-12 rounded-full border-2"
            style={{
              left: clickPulse.x,
              top: clickPulse.y,
              zIndex: 51,
              borderColor: "var(--color-accent)",
            }}
          />
        ) : null}
      </AnimatePresence>

      <motion.div
        className="pointer-events-none fixed z-50"
        style={{ x, y, translateX: "-50%", translateY: "-50%" }}
      >
        <div className="grid size-10 place-items-center rounded border-2 border-[var(--color-accent)] bg-[var(--color-bg)]">
          <MousePointer2 className="size-4 text-[var(--color-accent)]" strokeWidth={2.4} />
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        key={step.id}
        className="pointer-events-auto fixed bottom-8 left-1/2 z-50 -translate-x-1/2"
      >
        <div className={cn("w-[min(92vw,520px)] rounded border-2 border-[var(--color-line-strong)] bg-[var(--color-surface)] px-5 py-4")}>
          <div className="mb-2 flex items-center justify-between font-[family-name:var(--font-geist-mono)] text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--color-text-tertiary)]">
            <span className="inline-flex items-center gap-2">
              <span className="rec-dot" style={{ width: 5, height: 5 }} />
              <span>
                {String(currentIndex + 1).padStart(2, "0")} / {String(totalSteps).padStart(2, "0")}
              </span>
            </span>
            <button
              onClick={onSkip}
              className="inline-flex items-center gap-1 rounded px-2 py-0.5 transition-colors hover:bg-[var(--color-bg)] hover:text-[var(--color-text-primary)]"
              aria-label="Skip tour"
            >
              <X className="size-3" /> Skip
            </button>
          </div>
          <p className="text-sm font-semibold leading-snug text-[var(--color-text-primary)]">
            {step.message}
          </p>
          {step.subMessage ? (
            <p className="mt-1 text-xs leading-relaxed text-[var(--color-text-secondary)]">
              {step.subMessage}
            </p>
          ) : null}
          <div className="mt-3 flex items-center justify-between gap-3">
            <div className="flex flex-1 gap-1">
              {Array.from({ length: totalSteps }).map((_, i) => (
                <div
                  key={i}
                  className={cn(
                    "h-1 flex-1 rounded-sm transition-colors",
                    i <= currentIndex
                      ? "bg-[var(--color-accent)]"
                      : "bg-[var(--color-line-strong)]",
                  )}
                />
              ))}
            </div>
            <button
              onClick={onAdvance}
              className="inline-flex items-center gap-1 rounded border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-3 py-1 font-[family-name:var(--font-geist-mono)] text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-accent)]"
            >
              Next
            </button>
          </div>
        </div>
      </motion.div>
    </>
  );
}

function HighlightOverlay({
  rect,
  mode,
}: {
  rect: NonNullable<TargetRect>;
  mode: "pulse" | "spotlight" | "box";
}) {
  if (mode === "spotlight" || mode === "box" || mode === "pulse") {
    return (
      <motion.div
        layout
        className="pointer-events-none fixed z-40 rounded border-2 border-[var(--color-accent)]"
        style={{
          top: rect.top - 6,
          left: rect.left - 6,
          width: rect.width + 12,
          height: rect.height + 12,
        }}
      />
    );
  }
  return null;
}
