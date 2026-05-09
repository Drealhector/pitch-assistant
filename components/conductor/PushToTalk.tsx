"use client";

import { Button } from "@/components/shared/Button";

type Props = {
  /** "idle" — ready, "speaking" — avatar is currently saying something. */
  state: "idle" | "speaking" | "loading";
  /** Fired when the user mouses-down or holds the clicker key. */
  onPressStart: () => void;
  /** Fired on mouse-up / clicker-key release. */
  onPressEnd: () => void;
};

export function PushToTalk({ state, onPressStart, onPressEnd }: Props) {
  const label =
    state === "speaking"
      ? "Speaking…"
      : state === "loading"
        ? "Loading…"
        : "Hold to speak (or use clicker)";

  return (
    <Button
      variant="primary"
      className="w-full py-6 text-base"
      disabled={state !== "idle"}
      onMouseDown={onPressStart}
      onMouseUp={onPressEnd}
      onMouseLeave={onPressEnd}
      onTouchStart={onPressStart}
      onTouchEnd={onPressEnd}
    >
      {label}
    </Button>
  );
}
