"use client";

import { motion } from "motion/react";
import { Mic } from "lucide-react";
import { AppShell } from "@/components/shell/AppShell";
import { BackdropScene } from "@/components/shell/BackdropScene";
import { VoiceList } from "@/components/voice/VoiceList";
import { VoiceCloneForm } from "@/components/voice/VoiceCloneForm";
import { TourGuideCursor } from "@/components/voice/TourGuideCursor";
import { VOICE_TOUR } from "@/components/voice/TourScripts";
import { useTourGuide } from "@/hooks/useTourGuide";
import { SendPitchToScreen } from "@/components/pitch/SendPitchToScreen";

export default function VoicePage() {
  const tour = useTourGuide(VOICE_TOUR, {
    autoStart: true,
    storageKey: "pitch-assistant.tour.voice.seen",
  });

  return (
    <>
      <BackdropScene intensity="muted" />
      <AppShell>
        <div className="relative z-10 mx-auto w-full max-w-5xl px-6 pb-32 sm:px-10">
          {/* Module label row */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="flex items-center justify-between border-b border-[var(--color-line)] py-5 font-[family-name:var(--font-geist-mono)] text-[10px] tracking-[0.22em] text-[var(--color-text-tertiary)] uppercase"
          >
            <span className="inline-flex items-center gap-2">
              <Mic className="size-3" />
              01 / Voice Assistant
            </span>
            <button
              onClick={tour.restart}
              className="inline-flex items-center gap-2 rounded border border-[var(--color-line-strong)] bg-[var(--color-surface)] px-2.5 py-1 text-[10px] font-semibold tracking-[0.18em] text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-accent)]"
            >
              Replay tour
            </button>
          </motion.div>

          {/* Hero */}
          <motion.header
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="mt-12 flex flex-col items-start gap-4"
          >
            <h1
              data-tour="voice-title"
              className="font-[family-name:var(--font-geist-mono)] text-4xl font-semibold leading-[1.05] tracking-[-0.025em] text-[var(--color-text-primary)] sm:text-5xl"
            >
              <span className="text-[var(--color-accent)]">Pick a voice</span>
              <br />
              <span className="text-[var(--color-text-primary)]">
                that sounds like you.
              </span>
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-[var(--color-text-secondary)]">
              Clone your own voice in 30 seconds, or pick from the library to
              use right away.
            </p>
            <p
              data-tour="voice-shared-note"
              className="font-[family-name:var(--font-geist-mono)] text-[10px] uppercase tracking-[0.22em] text-[var(--color-text-tertiary)]"
            >
              Voices saved here also appear in Video Assistant.
            </p>
          </motion.header>

          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="mt-10"
          >
            <VoiceCloneForm />
          </motion.section>

          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="mt-12"
          >
            <VoiceList />
          </motion.section>

          {/* Send a saved pitch to display, using a voice from this page */}
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="mt-12 border-t border-[var(--color-line)] pt-8"
          >
            <h2 className="mb-3 font-[family-name:var(--font-geist-mono)] text-sm font-semibold uppercase tracking-[0.22em] text-[var(--color-text-primary)]">
              Send a pitch to screen
            </h2>
            <p className="mb-5 max-w-xl text-sm text-[var(--color-text-secondary)]">
              Pick a saved pitch and project it with your selected voice.
            </p>
            <SendPitchToScreen tone="voice" />
          </motion.section>
        </div>
      </AppShell>

      <TourGuideCursor
        step={tour.currentStep}
        isPlaying={tour.isPlaying}
        isFinished={tour.isFinished}
        currentIndex={tour.currentIndex}
        totalSteps={tour.steps.length}
        onAdvance={tour.advance}
        onSkip={tour.skip}
        onRestart={tour.restart}
      />
    </>
  );
}
