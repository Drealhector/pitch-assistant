/**
 * Bluetooth presentation-clicker hook.
 *
 * Most BT clickers (Logitech Spotlight, R400, etc.) emit standard keyboard events:
 *   - "Page Down" / ArrowRight / Space → next
 *   - "Page Up" / ArrowLeft → previous
 *   - "B" → blank screen
 *   - "F5" → start slideshow
 *
 * We bind:
 *   - "next" key (default ArrowRight) to push-to-talk while held, advance segment on release-tap
 *   - "previous" key (default ArrowLeft) to previous segment
 *   - "B" to panic (mute avatar + show "thank you" slide)
 *
 * Fully browser-side. No env vars or API keys needed.
 */

"use client";

import { useEffect, useRef } from "react";

export type ClickerAction = "ptt-down" | "ptt-up" | "previous" | "panic";

export type UseClickerOptions = {
  onAction: (action: ClickerAction) => void;
  /** Defaults to ArrowRight / PageDown / Space */
  pttKeys?: string[];
  /** Defaults to ArrowLeft / PageUp */
  prevKeys?: string[];
  /** Defaults to "b" / "B" */
  panicKeys?: string[];
  /** If true, ignores keypresses originating in form fields. Default true. */
  ignoreInInputs?: boolean;
};

const DEFAULT_PTT = ["ArrowRight", "PageDown", " ", "Spacebar"];
const DEFAULT_PREV = ["ArrowLeft", "PageUp"];
const DEFAULT_PANIC = ["b", "B"];

export function useClicker({
  onAction,
  pttKeys = DEFAULT_PTT,
  prevKeys = DEFAULT_PREV,
  panicKeys = DEFAULT_PANIC,
  ignoreInInputs = true,
}: UseClickerOptions): void {
  const pttDownRef = useRef(false);
  const handlerRef = useRef(onAction);

  // Keep latest handler in a ref via effect (React 19 lint disallows ref writes during render).
  useEffect(() => {
    handlerRef.current = onAction;
  }, [onAction]);

  useEffect(() => {
    function isFormField(target: EventTarget | null): boolean {
      if (!ignoreInInputs) return false;
      if (!(target instanceof HTMLElement)) return false;
      const tag = target.tagName;
      return (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        target.isContentEditable
      );
    }

    function onKeyDown(e: KeyboardEvent) {
      if (isFormField(e.target)) return;
      if (pttKeys.includes(e.key)) {
        e.preventDefault();
        if (!pttDownRef.current) {
          pttDownRef.current = true;
          handlerRef.current("ptt-down");
        }
        return;
      }
      if (prevKeys.includes(e.key)) {
        e.preventDefault();
        handlerRef.current("previous");
        return;
      }
      if (panicKeys.includes(e.key)) {
        e.preventDefault();
        handlerRef.current("panic");
        return;
      }
    }

    function onKeyUp(e: KeyboardEvent) {
      if (isFormField(e.target)) return;
      if (pttKeys.includes(e.key) && pttDownRef.current) {
        e.preventDefault();
        pttDownRef.current = false;
        handlerRef.current("ptt-up");
      }
    }

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [pttKeys, prevKeys, panicKeys, ignoreInInputs]);
}
