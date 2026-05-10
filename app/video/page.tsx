"use client";

import { motion } from "motion/react";
import { Video } from "lucide-react";
import { AppShell } from "@/components/shell/AppShell";
import { BackdropScene } from "@/components/shell/BackdropScene";
import { VideoList } from "@/components/video/VideoList";
import { VideoCloneForm } from "@/components/video/VideoCloneForm";
import { VoiceList } from "@/components/voice/VoiceList";
import { SendPitchToScreen } from "@/components/pitch/SendPitchToScreen";
import { useStore } from "@/lib/store/LocalStore";
import { useState } from "react";

export default function VideoPage() {
  const { sessions, voices } = useStore();
  void sessions;
  const [selectedVoiceId, setSelectedVoiceId] = useState<string | undefined>(
    voices[0]?.id,
  );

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
              <Video className="size-3" />
              02 / Video Assistant
            </span>
          </motion.div>

          {/* Hero */}
          <motion.header
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="mt-12 flex flex-col items-start gap-4"
          >
            <h1 className="font-[family-name:var(--font-geist-mono)] text-4xl font-semibold leading-[1.05] tracking-[-0.025em] text-[var(--color-text-primary)] sm:text-5xl">
              <span className="text-[var(--color-accent)]">Pick a face</span>
              <br />
              <span className="text-[var(--color-text-primary)]">
                to pair with your voice.
              </span>
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-[var(--color-text-secondary)]">
              Clone yourself on camera in 30 seconds, or pick a template. Pair
              with any voice you've saved.
            </p>
          </motion.header>

          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="mt-10"
          >
            <VideoCloneForm />
          </motion.section>

          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="mt-12"
          >
            <VideoList />
          </motion.section>

          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="mt-12"
          >
            <div className="mb-4 flex items-baseline justify-between border-b border-[var(--color-line)] pb-3">
              <h2 className="font-[family-name:var(--font-geist-mono)] text-xl font-semibold tracking-tight text-[var(--color-text-primary)]">
                Voices in your library
              </h2>
              <p className="font-[family-name:var(--font-geist-mono)] text-[10px] uppercase tracking-[0.22em] text-[var(--color-text-tertiary)]">
                Linked from Voice Assistant
              </p>
            </div>
            <VoiceList
              compact
              selectedId={selectedVoiceId}
              onSelect={(v) => setSelectedVoiceId(v.id)}
              allowRemove={false}
            />
          </motion.section>

          {/* Send a saved pitch to display, using a video from this page */}
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="mt-12 border-t border-[var(--color-line)] pt-8"
          >
            <h2 className="mb-3 font-[family-name:var(--font-geist-mono)] text-sm font-semibold uppercase tracking-[0.22em] text-[var(--color-text-primary)]">
              Send a pitch to screen
            </h2>
            <p className="mb-5 max-w-xl text-sm text-[var(--color-text-secondary)]">
              Pick a saved pitch and project it with your selected video.
            </p>
            <SendPitchToScreen tone="video" />
          </motion.section>
        </div>
      </AppShell>
    </>
  );
}
