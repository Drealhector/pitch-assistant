"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type TourStep = {
  id: string;
  /** CSS selector of the element to point at (e.g., '[data-tour="clone-button"]'). Pass null for an off-screen "floating" step. */
  targetSelector: string | null;
  /** What the assistant says during this step. */
  message: string;
  /** Optional sub-line shown beneath the main message. */
  subMessage?: string;
  /** Milliseconds to dwell before auto-advancing. */
  holdMs?: number;
  /** Visual treatment of the highlighted target. */
  highlight?: "pulse" | "spotlight" | "box";
  /** "click" plays a click ripple at the cursor mid-dwell. */
  action?: "point" | "click";
};

export type TourGuideState = {
  steps: TourStep[];
  currentIndex: number;
  isPlaying: boolean;
  isFinished: boolean;
};

const DEFAULT_HOLD_MS = 4000;

export function useTourGuide(steps: TourStep[], options?: { autoStart?: boolean; storageKey?: string }) {
  const autoStart = options?.autoStart ?? true;
  const storageKey = options?.storageKey;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const advance = useCallback(() => {
    clearTimer();
    setCurrentIndex((idx) => {
      const next = idx + 1;
      if (next >= steps.length) {
        setIsPlaying(false);
        setIsFinished(true);
        if (storageKey && typeof window !== "undefined") {
          window.localStorage.setItem(storageKey, "1");
        }
        return idx;
      }
      return next;
    });
  }, [steps.length, storageKey]);

  const start = useCallback(() => {
    clearTimer();
    setCurrentIndex(0);
    setIsFinished(false);
    setIsPlaying(true);
  }, []);

  const pause = useCallback(() => {
    clearTimer();
    setIsPlaying(false);
  }, []);

  const skip = useCallback(() => {
    clearTimer();
    setIsPlaying(false);
    setIsFinished(true);
    if (storageKey && typeof window !== "undefined") {
      window.localStorage.setItem(storageKey, "1");
    }
  }, [storageKey]);

  const restart = useCallback(() => {
    if (storageKey && typeof window !== "undefined") {
      window.localStorage.removeItem(storageKey);
    }
    start();
  }, [start, storageKey]);

  // Auto-start (respects localStorage seen flag if storageKey provided)
  useEffect(() => {
    if (!autoStart) return;
    if (storageKey && typeof window !== "undefined") {
      const seen = window.localStorage.getItem(storageKey);
      if (seen === "1") {
        setIsFinished(true);
        return;
      }
    }
    // small delay so layout settles
    const t = setTimeout(() => start(), 600);
    return () => clearTimeout(t);
  }, [autoStart, storageKey, start]);

  // Auto-advance on dwell
  useEffect(() => {
    if (!isPlaying || isFinished) return;
    const step = steps[currentIndex];
    if (!step) return;
    const hold = step.holdMs ?? DEFAULT_HOLD_MS;
    timerRef.current = setTimeout(() => {
      advance();
    }, hold);
    return () => clearTimer();
  }, [isPlaying, isFinished, currentIndex, steps, advance]);

  return {
    steps,
    currentIndex,
    currentStep: isPlaying || isFinished ? steps[currentIndex] ?? null : null,
    isPlaying,
    isFinished,
    advance,
    pause,
    skip,
    start,
    restart,
  };
}
