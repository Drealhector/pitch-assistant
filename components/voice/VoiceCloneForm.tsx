"use client";

import { motion, AnimatePresence } from "motion/react";
import { Mic, Square, Loader2, CheckCircle2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useStore } from "@/lib/store/LocalStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type RecordingState =
  | "idle"
  | "recording"
  | "review"
  | "naming"
  | "generating"
  | "done";

const TARGET_SECONDS = 30;

export function VoiceCloneForm() {
  const { addVoice } = useStore();
  const [state, setState] = useState<RecordingState>("idle");
  const [name, setName] = useState("");
  const [seconds, setSeconds] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  async function startRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        setState("review");
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((t) => t.stop());
          streamRef.current = null;
        }
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setSeconds(0);
      setState("recording");
      intervalRef.current = setInterval(() => {
        setSeconds((s) => {
          if (s + 1 >= TARGET_SECONDS) {
            stopRecording();
          }
          return s + 1;
        });
      }, 1000);
    } catch (err) {
      console.error(err);
      alert(
        "Could not access microphone. Check your browser permission and try again.",
      );
      setState("idle");
    }
  }

  function stopRecording() {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (mediaRecorderRef.current?.state === "recording") {
      mediaRecorderRef.current.stop();
    }
  }

  function reset() {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioUrl(null);
    setSeconds(0);
    setName("");
    setState("idle");
  }

  async function generateClone() {
    if (!name.trim()) return;
    setState("generating");
    await new Promise((r) => setTimeout(r, 1800));
    addVoice({
      name: name.trim(),
      source: "cloned",
      descriptor: "Cloned from your sample",
    });
    setState("done");
    setTimeout(() => reset(), 1800);
  }

  return (
    <div
      data-tour="clone-card"
      className="surface relative overflow-hidden rounded-[var(--radius-card)]"
    >
      {/* Top label */}
      <div className="flex items-center justify-between border-b border-[var(--color-line)] px-6 py-3">
        <span className="font-[family-name:var(--font-geist-mono)] text-[10px] font-semibold tracking-[0.22em] text-[var(--color-text-tertiary)] uppercase">
          Clone / 30s sample
        </span>
        <span className="font-[family-name:var(--font-geist-mono)] text-[10px] font-semibold tracking-[0.22em] text-[var(--color-text-tertiary)] uppercase">
          Mocked
        </span>
      </div>

      <div className="p-6 sm:p-8">
        <h3 className="font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight text-[var(--color-text-primary)]">
          Clone your voice
        </h3>
        <p className="mt-1 max-w-md text-sm text-[var(--color-text-secondary)]">
          Record a 30-second sample. We'll generate a digital copy you can use
          anywhere in the app.
        </p>

        <div className="mt-6">
          <AnimatePresence mode="wait">
            {state === "idle" && (
              <motion.div
                key="idle"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-wrap items-center gap-4"
              >
                <Button onClick={startRecording} variant="primary" size="lg">
                  <Mic className="size-4" /> Start recording
                </Button>
                <p className="font-[family-name:var(--font-geist-mono)] text-[10px] uppercase tracking-[0.18em] text-[var(--color-text-tertiary)]">
                  Read any text out loud
                </p>
              </motion.div>
            )}

            {state === "recording" && (
              <motion.div
                key="recording"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-4"
              >
                <div className="flex items-center gap-4">
                  <Button onClick={stopRecording} variant="outline" size="lg">
                    <Square className="size-3.5 fill-[var(--color-accent)] text-[var(--color-accent)]" />{" "}
                    Stop
                  </Button>
                  <div className="inline-flex items-center gap-2 font-[family-name:var(--font-geist-mono)] text-[10px] font-semibold tracking-[0.22em] text-[var(--color-text-primary)] uppercase">
                    <span className="rec-dot" style={{ width: 6, height: 6 }} />
                    Rec — {seconds}s / {TARGET_SECONDS}s
                  </div>
                </div>
                <RecordingMeter />
                <Progress value={(seconds / TARGET_SECONDS) * 100} />
              </motion.div>
            )}

            {state === "review" && audioUrl && (
              <motion.div
                key="review"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-4"
              >
                <audio controls src={audioUrl} className="w-full max-w-md" />
                <div className="flex flex-wrap items-center gap-3">
                  <Button onClick={() => setState("naming")} variant="primary">
                    Sounds good
                  </Button>
                  <Button onClick={reset} variant="ghost">
                    Re-record
                  </Button>
                </div>
              </motion.div>
            )}

            {state === "naming" && (
              <motion.div
                key="naming"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-3"
              >
                <label className="font-[family-name:var(--font-geist-mono)] text-[10px] font-semibold tracking-[0.22em] text-[var(--color-text-tertiary)] uppercase">
                  Name this voice
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <Input
                    autoFocus
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. My founder voice"
                    className="max-w-xs"
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && name.trim()) generateClone();
                    }}
                  />
                  <Button
                    onClick={generateClone}
                    disabled={!name.trim()}
                    variant="primary"
                  >
                    Generate
                  </Button>
                  <Button onClick={reset} variant="ghost">
                    Cancel
                  </Button>
                </div>
              </motion.div>
            )}

            {state === "generating" && (
              <motion.div
                key="generating"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-3 font-[family-name:var(--font-geist-mono)] text-[11px] uppercase tracking-[0.22em] text-[var(--color-text-secondary)]"
              >
                <Loader2 className="size-4 animate-spin text-[var(--color-accent)]" />
                Generating your voice clone…
              </motion.div>
            )}

            {state === "done" && (
              <motion.div
                key="done"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-2 font-[family-name:var(--font-geist-mono)] text-[11px] uppercase tracking-[0.22em] text-[var(--color-success)]"
              >
                <CheckCircle2 className="size-5" /> Voice saved.
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function Progress({ value }: { value: number }) {
  return (
    <div className="h-1 w-full overflow-hidden rounded bg-[var(--color-line)]">
      <motion.div
        className="h-full bg-[var(--color-accent)]"
        initial={false}
        animate={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        transition={{ type: "spring", stiffness: 80, damping: 20 }}
      />
    </div>
  );
}

function RecordingMeter() {
  // Generate random bar heights only on client to prevent SSR hydration mismatch.
  const [seeds, setSeeds] = useState<Array<{ a: number; b: number; c: number; dur: number }>>([]);
  useEffect(() => {
    setSeeds(
      Array.from({ length: 48 }).map(() => ({
        a: 6 + Math.random() * 14,
        b: 10 + Math.random() * 30,
        c: 6 + Math.random() * 14,
        dur: 0.5 + Math.random() * 0.5,
      })),
    );
  }, []);

  return (
    <div className="flex h-12 items-end gap-1">
      {seeds.map((s, i) => (
        <motion.span
          key={i}
          className="block w-1 rounded-sm bg-[var(--color-accent)]"
          initial={{ height: 6 }}
          animate={{ height: [`${s.a}px`, `${s.b}px`, `${s.c}px`] }}
          transition={{
            duration: s.dur,
            repeat: Infinity,
            delay: i * 0.02,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}
