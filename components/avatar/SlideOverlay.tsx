"use client";

import type { Slide } from "@/lib/pitch-store";

type Props = {
  slide: Slide | null;
  /** Where on the screen the slide overlay sits. */
  position?: "right" | "bottom" | "fullscreen";
};

export function SlideOverlay({ slide, position = "right" }: Props) {
  if (!slide) return null;

  const containerClass =
    position === "fullscreen"
      ? "absolute inset-0 bg-black"
      : position === "bottom"
        ? "absolute bottom-6 left-6 right-6 rounded-lg bg-white shadow-2xl dark:bg-zinc-900"
        : "absolute right-6 top-1/2 w-[40%] -translate-y-1/2 rounded-lg bg-white shadow-2xl dark:bg-zinc-900";

  return (
    <div className={containerClass}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={slide.imageUrl}
        alt={slide.label}
        className={`${
          position === "fullscreen" ? "h-full w-full object-contain" : "h-auto w-full rounded-t-lg"
        }`}
      />
      {position !== "fullscreen" && (
        <div className="border-t border-zinc-200 px-4 py-2 text-sm dark:border-zinc-800">
          {slide.label}
        </div>
      )}
    </div>
  );
}
