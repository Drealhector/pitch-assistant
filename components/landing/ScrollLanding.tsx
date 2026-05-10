"use client";

import { useRef } from "react";
import { motion, useTransform } from "motion/react";
import { useStageScroll } from "@/hooks/useStageScroll";
import { StageMic } from "./StageMic";
import { LayerFeatures } from "./LayerFeatures";
import { SectionPanel } from "./SectionPanel";
import { StaggerWords } from "./StaggerWords";
import { VoiceIcon } from "./icons/VoiceIcon";
import { VideoIcon } from "./icons/VideoIcon";
import { PitchIcon } from "./icons/PitchIcon";

const VOICE_FEATURES = [
  { num: "01", title: "Clone in 30 seconds", body: "Record a short sample, get back a digital copy of your voice." },
  { num: "02", title: "Library of voices", body: "Pick a starter voice you can use right away — no recording needed." },
  { num: "03", title: "Cursor-style narration", body: "A guided cursor walks you through every step, narrating in your voice." },
  { num: "04", title: "Shared with Video", body: "Voices saved here also appear in Video Assistant — one library, both pages." },
];

const VIDEO_FEATURES = [
  { num: "01", title: "Camera clone", body: "30-second on-camera segment generates a lip-synced replica." },
  { num: "02", title: "Template gallery", body: "Pick a face/setting if you'd rather not be on camera." },
  { num: "03", title: "Pair any voice", body: "Match any saved voice to any face — mix and match presenters." },
  { num: "04", title: "Real-time lip-sync", body: "Renders at sub-2-second latency for live pitch use." },
];

const PITCH_FEATURES = [
  { num: "01", title: "At most 10 questions", body: "Fewer if you upload material that already answers them." },
  { num: "02", title: "Upload anything", body: "Decks, docs, transcripts, even voice notes — all parsed." },
  { num: "03", title: "Streamed generation", body: "Watch the pitch write itself, section by section." },
  { num: "04", title: "Edit, project, display", body: "Refine the pitch, then send it straight to a screen." },
];

/**
 * ScrollLanding — Telnyx-pattern. Sticky mic on the right, sections scrolling
 * past on the left. Per-active-section, a numbered features list appears
 * alongside the mic explaining what that layer does.
 */
export function ScrollLanding() {
  const containerRef = useRef<HTMLDivElement>(null);
  const stage = useStageScroll(containerRef);

  const stageY = useTransform(stage.scrollYProgress, [0, 0.18], [40, 0]);
  const stageOpacity = useTransform(stage.scrollYProgress, [0, 0.06], [0.85, 1]);

  return (
    <div ref={containerRef} className="relative">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-x-8 px-6 sm:px-10 md:grid-cols-12">
        {/* === LEFT: stacked sections === */}
        <div className="md:col-span-5 md:col-start-1">
          {/* HERO */}
          <section className="flex min-h-screen flex-col justify-center">
            <div className="flex items-center gap-3 pb-6 font-[family-name:var(--font-geist-mono)] text-[10px] tracking-[0.22em] text-[var(--color-text-tertiary)] uppercase">
              <span className="rec-dot" style={{ width: 6, height: 6 }} />
              <span>Live AI Pitch Assistant — V1</span>
            </div>
            <StaggerWords
              as="h1"
              text="A confident co-presenter that never freezes."
              className="font-[family-name:var(--font-geist-mono)] text-5xl font-semibold leading-[1.02] tracking-[-0.03em] text-[var(--color-text-primary)] sm:text-6xl lg:text-7xl"
            />
            <StaggerWords
              as="p"
              text="Clone your voice and face, gather your story, and generate a world-class pitch — tailored to you."
              stagger={0.022}
              amount={0.4}
              className="mt-7 max-w-md text-base leading-relaxed text-[var(--color-text-secondary)] sm:text-lg"
            />
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="mt-10 flex items-center gap-3 font-[family-name:var(--font-geist-mono)] text-[10px] tracking-[0.22em] text-[var(--color-text-tertiary)] uppercase"
            >
              <span className="block h-px w-8 bg-[var(--color-line-strong)]" />
              <span>Scroll to explore</span>
              <ScrollHint />
            </motion.div>
          </section>

          <SectionPanel
            tone="voice"
            icon={<VoiceIcon size={88} />}
            title="Pick a voice that sounds like you."
            description="Clone your own voice in 30 seconds, or pick one from the library. Voices saved here also appear in Video Assistant — one library across both."
            href="/voice"
            ctaLabel="Open Voice"
            intensity={stage.voice.intensity}
          />

          <SectionPanel
            tone="video"
            icon={<VideoIcon size={88} />}
            title="Pair your voice with a face."
            description="Clone yourself on camera in 30 seconds, or pick a template. Pair the result with any voice you've saved — your full presenter, ready in minutes."
            href="/video"
            ctaLabel="Open Video"
            intensity={stage.video.intensity}
          />

          <SectionPanel
            tone="pitch"
            icon={<PitchIcon size={88} />}
            title="A short conversation. A world-class pitch."
            description="At most 10 questions — fewer if you upload material that answers them. Drop a deck, a doc, or a voice note, and we'll write a pitch in your voice."
            href="/pitch"
            ctaLabel="Open Pitch"
            intensity={stage.pitch.intensity}
          />

          <SectionPanel
            tone="cta"
            title="Ready to take the stage?"
            description="Build your voice, your face, and your script. Then go live — confident, prepared, and never frozen."
            href="/voice"
            ctaLabel="Begin →"
          />
        </div>

        {/* === RIGHT: sticky stage with mic + per-layer feature panels === */}
        <div className="hidden md:col-span-7 md:col-start-6 md:block">
          <div className="sticky top-0 flex h-screen items-center">
            <motion.div
              style={{ y: stageY, opacity: stageOpacity }}
              className="relative grid w-full grid-cols-[1fr_auto] items-center gap-6"
            >
              {/* Features column — only one is visible at a time (intensity-driven) */}
              <div className="relative min-h-[420px]">
                {/* All three stacked at the same position; each fades in at the right scroll */}
                <div className="absolute inset-0">
                  <LayerFeatures
                    intensity={stage.voice.intensity}
                    tone="#FF9166"
                    kicker="01 / VOICE"
                    headline="Pick a voice that sounds like you."
                    features={VOICE_FEATURES}
                  />
                </div>
                <div className="absolute inset-0">
                  <LayerFeatures
                    intensity={stage.video.intensity}
                    tone="#7B8CFF"
                    kicker="02 / VIDEO"
                    headline="Pair your voice with a face."
                    features={VIDEO_FEATURES}
                  />
                </div>
                <div className="absolute inset-0">
                  <LayerFeatures
                    intensity={stage.pitch.intensity}
                    tone="#4FB89C"
                    kicker="03 / PITCH"
                    headline="A short conversation. A world-class pitch."
                    features={PITCH_FEATURES}
                  />
                </div>
              </div>

              {/* Mic — kept compact so the horizontal-split fan-out has room next to the features list */}
              <div className="w-[min(300px,100%)] shrink-0">
                <StageMic stage={stage} />
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Mobile inline mic — visible <md only */}
      <div className="md:hidden">
        <div className="mx-auto max-w-md px-6 pt-12">
          <StageMic stage={stage} />
        </div>
      </div>
    </div>
  );
}

function ScrollHint() {
  return (
    <motion.span
      animate={{ y: [0, 4, 0] }}
      transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
      className="inline-block"
    >
      ↓
    </motion.span>
  );
}
