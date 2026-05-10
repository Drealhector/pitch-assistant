"use client";

import { motion, AnimatePresence } from "motion/react";
import { Video, Square, Loader2, CheckCircle2, Camera } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useStore } from "@/lib/store/LocalStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type State =
  | "idle"
  | "recording"
  | "review"
  | "naming"
  | "generating"
  | "done";

const TARGET_SECONDS = 30;

export function VideoCloneForm() {
  const { addVideo } = useStore();
  const [state, setState] = useState<State>("idle");
  const [name, setName] = useState("");
  const [seconds, setSeconds] = useState(0);
  const [streamReady, setStreamReady] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  async function startRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 720, height: 720, facingMode: "user" },
        audio: true,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.muted = true;
        await videoRef.current.play();
      }
      setStreamReady(true);
      setState("recording");
      setSeconds(0);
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
        "Could not access camera. Check your browser permission and try again.",
      );
      setState("idle");
    }
  }

  function stopRecording() {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setState("review");
  }

  function reset() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setStreamReady(false);
    setSeconds(0);
    setName("");
    setState("idle");
  }

  async function generateClone() {
    if (!name.trim()) return;
    setState("generating");
    await new Promise((r) => setTimeout(r, 1800));
    addVideo({
      name: name.trim(),
      source: "cloned",
      descriptor: "Cloned from your camera sample",
    });
    setState("done");
    setTimeout(() => reset(), 1800);
  }

  return (
    <div className="surface relative overflow-hidden rounded-[var(--radius-card)]">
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
          Clone yourself on camera
        </h3>
        <p className="mt-1 max-w-md text-sm text-[var(--color-text-secondary)]">
          Record a 30-second segment looking at the camera. We'll generate a
          digital replica.
        </p>

        <div className="mt-6">
          <div className="relative mx-auto aspect-square w-full max-w-xs overflow-hidden rounded border border-[var(--color-line-strong)] bg-[var(--color-bg)]">
            <video
              ref={videoRef}
              className="size-full object-cover"
              playsInline
              muted
            />
            {!streamReady ? (
              <div className="absolute inset-0 grid place-items-center">
                <div className="flex flex-col items-center gap-2 text-[var(--color-text-tertiary)]">
                  <Camera className="size-6" />
                  <span className="font-[family-name:var(--font-geist-mono)] text-[10px] uppercase tracking-[0.18em]">
                    Camera off
                  </span>
                </div>
              </div>
            ) : null}
            {state === "recording" ? (
              <div className="absolute inset-x-3 bottom-3 flex items-center justify-between rounded border border-[var(--color-line-strong)] bg-black/65 px-3 py-1.5 backdrop-blur-md">
                <div className="inline-flex items-center gap-2 font-[family-name:var(--font-geist-mono)] text-[10px] font-semibold uppercase tracking-[0.22em] text-white">
                  <span className="rec-dot" style={{ width: 5, height: 5 }} />
                  Rec
                </div>
                <span className="font-[family-name:var(--font-geist-mono)] text-[10px] font-semibold tabular-nums uppercase tracking-[0.18em] text-white">
                  {seconds}s / {TARGET_SECONDS}s
                </span>
              </div>
            ) : null}
          </div>

          <div className="mt-5">
            <AnimatePresence mode="wait">
              {state === "idle" && (
                <motion.div
                  key="idle"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-wrap items-center gap-3"
                >
                  <Button onClick={startRecording} variant="primary" size="lg">
                    <Video className="size-4" /> Start camera
                  </Button>
                  <p className="font-[family-name:var(--font-geist-mono)] text-[10px] uppercase tracking-[0.18em] text-[var(--color-text-tertiary)]">
                    Look at the lens, vary your expression
                  </p>
                </motion.div>
              )}

              {state === "recording" && (
                <motion.div
                  key="recording"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center gap-3"
                >
                  <Button onClick={stopRecording} variant="outline" size="lg">
                    <Square className="size-3.5 fill-[var(--color-accent)] text-[var(--color-accent)]" />{" "}
                    Stop
                  </Button>
                </motion.div>
              )}

              {state === "review" && (
                <motion.div
                  key="review"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-wrap items-center gap-3"
                >
                  <Button onClick={() => setState("naming")} variant="primary">
                    Looks good
                  </Button>
                  <Button onClick={reset} variant="ghost">
                    Re-record
                  </Button>
                </motion.div>
              )}

              {state === "naming" && (
                <motion.div
                  key="naming"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-wrap items-center gap-3"
                >
                  <Input
                    autoFocus
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Founder talking head"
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
                  Generating your video clone…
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
                  <CheckCircle2 className="size-5" /> Video saved.
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
