"use client";

import { useState } from "react";
import { useChannel } from "@/hooks/useChannel";
import { useClicker } from "@/hooks/useClicker";
import { SegmentList } from "@/components/conductor/SegmentList";
import { PushToTalk } from "@/components/conductor/PushToTalk";
import { QAMode } from "@/components/conductor/QAMode";
import { SlidePreview } from "@/components/conductor/SlidePreview";
import {
  StatusBar,
  type ServiceStatus,
} from "@/components/conductor/StatusBar";
import type { PitchSegment, Slide } from "@/lib/pitch-store";

/**
 * Conductor page — runs on the laptop on stage.
 *
 * Skeleton: shows the layout and wires hooks to the realtime channel and
 * clicker, but the buttons don't yet call APIs (TODO Phases 2-4).
 */
export default function ConductorPage() {
  const [segments] = useState<PitchSegment[]>([]); // TODO Phase 2: load from /api/pitches
  const [currentSegmentIndex, setCurrentSegmentIndex] = useState(0);
  const [currentSlide] = useState<Slide | null>(null);
  const [pttState, setPttState] = useState<"idle" | "speaking" | "loading">(
    "idle",
  );
  const [qaActive, setQaActive] = useState(false);
  const [qaState, setQaState] = useState<
    "idle" | "recording" | "transcribing" | "answering"
  >("idle");
  const [lastTranscript, setLastTranscript] = useState<string | null>(null);

  const channel = useChannel(() => {
    // Conductor mostly publishes; ignore inbound for now.
  });

  useClicker({
    onAction: (action) => {
      if (qaActive) return; // disable segment clicker bindings during Q&A
      if (action === "ptt-down") onPressStart();
      else if (action === "ptt-up") onPressEnd();
      else if (action === "previous") {
        setCurrentSegmentIndex((i) => Math.max(0, i - 1));
      } else if (action === "panic") {
        void channel.publish({ type: "panic", reason: "panic-key" });
      }
    },
  });

  function onPressStart() {
    setPttState("loading");
    // TODO Phase 3: call /api/segment-cue, then publish "speak" event.
    // For now, fake a brief flash to prove the wiring.
    setTimeout(() => setPttState("speaking"), 100);
  }

  function onPressEnd() {
    setPttState("idle");
  }

  const statuses: Record<
    "channel" | "tavus" | "claude" | "mic" | "projector",
    ServiceStatus
  > = {
    channel: channel.status === "ready" ? "ok" : channel.status === "error" ? "down" : "warn",
    tavus: "unknown",
    claude: "unknown",
    mic: "unknown",
    projector: "unknown",
  };

  return (
    <div className="mx-auto flex max-w-6xl flex-1 flex-col gap-4 p-6">
      <header className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Conductor</h1>
        <StatusBar statuses={statuses} />
      </header>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[260px_1fr_320px]">
        <aside className="rounded-md border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="mb-2 text-sm font-semibold">Segments</h2>
          <SegmentList
            segments={segments}
            currentIndex={currentSegmentIndex}
            onSelect={setCurrentSegmentIndex}
          />
        </aside>

        <section className="flex flex-col gap-4">
          <PushToTalk
            state={pttState}
            onPressStart={onPressStart}
            onPressEnd={onPressEnd}
          />
          <QAMode
            active={qaActive}
            onToggle={setQaActive}
            onRecordStart={() => setQaState("recording")}
            onRecordStop={() => setQaState("transcribing")}
            lastTranscript={lastTranscript}
            onSubmit={() => {
              setQaState("answering");
              // TODO Phase 4: POST /api/qa-respond, publish "speak" event.
              setTimeout(() => setQaState("idle"), 100);
              setLastTranscript(null);
            }}
            state={qaState}
          />
        </section>

        <aside className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold">Current slide</h2>
          <SlidePreview slide={currentSlide} />
        </aside>
      </div>
    </div>
  );
}
