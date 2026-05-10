"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { AppShell } from "@/components/shell/AppShell";
import { BackdropScene } from "@/components/shell/BackdropScene";
import { PitchIntro } from "@/components/pitch/PitchIntro";
import { PitchChat } from "@/components/pitch/PitchChat";
import { PitchResult } from "@/components/pitch/PitchResult";
import { PitchUploadDialog } from "@/components/pitch/PitchUploadDialog";
import { EarlierPitches } from "@/components/pitch/EarlierPitches";
import { useStore } from "@/lib/store/LocalStore";
import { type PendingMaterial } from "@/components/pitch/UploadDock";

type Phase = "intro" | "gathering" | "ready";

type GenerationInput = {
  history: Array<{ role: "user" | "assistant"; content: string }>;
  materials: PendingMaterial[];
};

export default function PitchPage() {
  const { createSession } = useStore();
  const [phase, setPhase] = useState<Phase>("intro");
  const [questionsAsked, setQuestionsAsked] = useState(0);
  const [sessionId, setSessionId] = useState<string | undefined>();
  const [generationInput, setGenerationInput] = useState<GenerationInput | null>(
    null,
  );
  const [showUpload, setShowUpload] = useState(false);

  function handleReadyToGenerate(data: GenerationInput) {
    // Persist a session so the result + display flow can reference it later.
    const sess = createSession({});
    setSessionId(sess.id);
    setGenerationInput(data);
    setPhase("ready");
  }

  function handleRestart() {
    setQuestionsAsked(0);
    setSessionId(undefined);
    setGenerationInput(null);
    setPhase("intro");
  }

  return (
    <>
      <BackdropScene intensity="muted" />
      <AppShell>
        <div className="relative z-10 mx-auto w-full max-w-5xl px-6 py-6 sm:px-10 sm:py-10">
          <AnimatePresence mode="wait">
            {phase === "intro" && (
              <motion.div
                key="intro"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.5 }}
                className="space-y-12"
              >
                <div className="grid place-items-center">
                  <PitchIntro
                    onContinue={() => setPhase("gathering")}
                    onUploadOnly={() => setShowUpload(true)}
                  />
                </div>
                <EarlierPitches />
              </motion.div>
            )}

            {phase === "gathering" && (
              <motion.div
                key="gathering"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
              >
                <PitchChat
                  questionsAsked={questionsAsked}
                  onIncrementQuestions={() =>
                    setQuestionsAsked((n) => Math.min(n + 1, 10))
                  }
                  onReadyToGenerate={handleReadyToGenerate}
                />
              </motion.div>
            )}

            {phase === "ready" && generationInput && sessionId && (
              <motion.div
                key="ready"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
              >
                <PitchResult
                  sessionId={sessionId}
                  history={generationInput.history}
                  materials={generationInput.materials}
                  onRestart={handleRestart}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </AppShell>

      {showUpload ? (
        <PitchUploadDialog onClose={() => setShowUpload(false)} />
      ) : null}
    </>
  );
}
