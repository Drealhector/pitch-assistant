"use client";

import { useState } from "react";
import { useChannel } from "@/hooks/useChannel";
import { TavusEmbed } from "@/components/avatar/TavusEmbed";
import { SlideOverlay } from "@/components/avatar/SlideOverlay";
import type { Slide } from "@/lib/pitch-store";

/**
 * Avatar page — full-screen on the projector via HDMI output 2.
 *
 * Subscribes to the realtime channel. On "speak" events, calls Tavus
 * to make Hector say the text. On "slide-change" events, swaps the
 * overlay image.
 */
export default function AvatarPage() {
  const [streamUrl, setStreamUrl] = useState<string | null>(null);
  const [slide, setSlide] = useState<Slide | null>(null);

  useChannel((event) => {
    if (event.type === "speak") {
      // TODO Phase 3: call lib/tavus.sayText, set streamUrl from result.
      void event.text;
    } else if (event.type === "slide-change") {
      // TODO Phase 4: lookup slide from pitch store and setSlide(...).
      void event.slideId;
    } else if (event.type === "panic") {
      setStreamUrl(null);
      setSlide(null);
    }
  });

  return (
    <div className="relative h-screen w-screen bg-black">
      <TavusEmbed streamUrl={streamUrl} />
      <SlideOverlay slide={slide} position="right" />
    </div>
  );
}
