"use client";

import type { Slide } from "@/lib/pitch-store";

type Props = {
  slide: Slide | null;
};

export function SlidePreview({ slide }: Props) {
  if (!slide) {
    return (
      <div className="flex aspect-video w-full items-center justify-center rounded-md border border-dashed border-zinc-300 bg-zinc-50 text-xs text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900">
        No slide active
      </div>
    );
  }

  return (
    <figure className="overflow-hidden rounded-md border border-zinc-200 dark:border-zinc-800">
      {/* Avoid next/image here so we don't tie this preview to remoteImage config. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={slide.imageUrl}
        alt={slide.label}
        className="aspect-video w-full object-cover"
      />
      <figcaption className="border-t border-zinc-200 bg-white px-3 py-1 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
        {slide.label}
      </figcaption>
    </figure>
  );
}
