"use client";

import { useState } from "react";

type Props = {
  /** Tavus stream URL returned by `tavus.sayText`, or null when nothing is playing. */
  streamUrl: string | null;
};

/**
 * Avatar embed. Renders the Tavus live stream in a full-bleed iframe.
 *
 * TODO Phase 1: replace iframe approach with Tavus's official client SDK
 * if it offers lower latency / better lip-sync.
 */
export function TavusEmbed({ streamUrl }: Props) {
  // Track which URL errored. When streamUrl changes, hasError naturally
  // becomes false because erroredUrl no longer matches — no effect needed.
  const [erroredUrl, setErroredUrl] = useState<string | null>(null);
  const hasError = erroredUrl !== null && erroredUrl === streamUrl;

  if (!streamUrl) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-black text-white">
        <div className="text-center">
          <div className="mb-2 text-4xl font-semibold tracking-tight">
            Hector Pitch
          </div>
          <div className="text-sm text-zinc-400">
            Avatar idle — waiting for cue
          </div>
        </div>
      </div>
    );
  }

  if (hasError) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-black text-red-400">
        Avatar stream failed. Falling back to the human pitcher.
      </div>
    );
  }

  return (
    <iframe
      src={streamUrl}
      title="Hector avatar"
      allow="microphone; camera; autoplay"
      className="h-full w-full border-0"
      onError={() => setErroredUrl(streamUrl)}
    />
  );
}
