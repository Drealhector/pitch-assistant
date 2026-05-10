"use client";

import { use, useEffect, useMemo, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Mic,
  Moon,
  Sun,
  Video as VideoIc,
  X,
} from "lucide-react";
import { useSession, useStore } from "@/lib/store/LocalStore";
import { useTheme } from "@/lib/theme/ThemeProvider";
import { Button } from "@/components/ui/button";

type SectionSlide = { heading: string; body: string };

/**
 * Parse the generated pitch markdown into slides per `## Heading`.
 * If there's no heading, the entire pitch becomes one slide.
 */
function parsePitchToSlides(pitch: string): SectionSlide[] {
  if (!pitch.trim()) return [];
  const blocks = pitch.split(/\n(?=##\s+)/);
  const slides: SectionSlide[] = [];
  for (const block of blocks) {
    const m = block.match(/^##\s+(.+)\s*\n([\s\S]*)$/);
    if (m) {
      slides.push({ heading: m[1].trim(), body: m[2].trim() });
    } else if (block.trim()) {
      slides.push({ heading: "", body: block.trim() });
    }
  }
  return slides;
}

export default function PitchDisplayPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const session = useSession(id);
  const { voices, videos } = useStore();
  const { theme, toggleTheme } = useTheme();

  const slides = useMemo(
    () => parsePitchToSlides(session?.generatedPitch ?? ""),
    [session?.generatedPitch],
  );
  const [slideIndex, setSlideIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [presenterMode, setPresenterMode] = useState<
    "select" | "voice" | "video" | "text"
  >("select");
  const [pickedVoiceId, setPickedVoiceId] = useState<string | undefined>();
  const [pickedVideoId, setPickedVideoId] = useState<string | undefined>();

  const linkedVoice = voices.find((v) => v.id === pickedVoiceId);
  const linkedVideo = videos.find((v) => v.id === pickedVideoId);

  const next = useCallback(() => {
    setDirection(1);
    setSlideIndex((i) => Math.min(i + 1, slides.length - 1));
  }, [slides.length]);

  const prev = useCallback(() => {
    setDirection(-1);
    setSlideIndex((i) => Math.max(i - 1, 0));
  }, []);

  // Keyboard navigation
  useEffect(() => {
    if (presenterMode === "select") return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        next();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        prev();
      } else if (e.key === "Escape") {
        router.back();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev, router, presenterMode]);

  // Simple voice readout per slide change (real ElevenLabs/Tavus integration later)
  useEffect(() => {
    if (presenterMode !== "voice") return;
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const slide = slides[slideIndex];
    if (!slide) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(`${slide.heading}. ${slide.body}`);
    u.rate = 1.0;
    u.volume = 0.85;
    window.speechSynthesis.speak(u);
    return () => window.speechSynthesis.cancel();
  }, [slideIndex, slides, presenterMode]);

  if (!session) {
    return (
      <div className="grid min-h-screen place-items-center bg-[var(--color-bg)] text-[var(--color-text-primary)]">
        <div className="text-center">
          <p className="font-[family-name:var(--font-geist-mono)] text-xs uppercase tracking-[0.22em] text-[var(--color-text-tertiary)]">
            Pitch not found
          </p>
          <button
            onClick={() => router.push("/pitch")}
            className="mt-4 rounded border border-[var(--color-line-strong)] bg-[var(--color-surface)] px-4 py-2 text-sm hover:border-[var(--color-accent)]"
          >
            Back to Pitch
          </button>
        </div>
      </div>
    );
  }

  if (!slides.length) {
    return (
      <div className="grid min-h-screen place-items-center bg-[var(--color-bg)] text-[var(--color-text-primary)]">
        <div className="text-center">
          <p className="font-[family-name:var(--font-geist-mono)] text-xs uppercase tracking-[0.22em] text-[var(--color-text-tertiary)]">
            This pitch has no content yet
          </p>
        </div>
      </div>
    );
  }

  // Pre-display: choose presenter
  if (presenterMode === "select") {
    return (
      <PresenterPicker
        voices={voices}
        videos={videos}
        onChoose={(mode, ids) => {
          setPickedVoiceId(ids?.voiceId);
          setPickedVideoId(ids?.videoId);
          setPresenterMode(mode);
        }}
        onCancel={() => router.back()}
      />
    );
  }

  const slide = slides[slideIndex];

  return (
    <div className="relative min-h-screen overflow-hidden bg-[var(--color-bg)]">
      {/* Top bar */}
      <header className="absolute inset-x-0 top-0 z-30 flex items-center justify-between gap-3 border-b border-[var(--color-line)] bg-[var(--color-bg)]/80 px-6 py-3 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.back()}
            aria-label="Exit display"
            className="grid size-8 place-items-center rounded border border-[var(--color-line-strong)] bg-[var(--color-surface)] text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-accent)]"
          >
            <X className="size-4" />
          </button>
          <span className="font-[family-name:var(--font-geist-mono)] text-[10px] font-semibold tracking-[0.22em] uppercase text-[var(--color-text-primary)]">
            <span className="rec-dot mr-2 inline-block" style={{ width: 6, height: 6 }} />
            Display Mode
          </span>
        </div>

        <div className="flex items-center gap-3">
          {/* Slide counter */}
          <span className="font-[family-name:var(--font-geist-mono)] text-[11px] font-semibold tabular-nums tracking-[0.18em] uppercase text-[var(--color-text-secondary)]">
            {String(slideIndex + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
          </span>

          {/* Presenter badge */}
          {presenterMode === "voice" && linkedVoice ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-line-strong)] bg-[var(--color-surface)] px-3 py-1 font-[family-name:var(--font-geist-mono)] text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--color-text-primary)]">
              <Mic className="size-3" /> {linkedVoice.name}
            </span>
          ) : null}
          {presenterMode === "video" && linkedVideo ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-line-strong)] bg-[var(--color-surface)] px-3 py-1 font-[family-name:var(--font-geist-mono)] text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--color-text-primary)]">
              <VideoIc className="size-3" /> {linkedVideo.name}
            </span>
          ) : null}

          {/* Theme toggle (works inside Display) */}
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="grid size-8 place-items-center rounded border border-[var(--color-line-strong)] bg-[var(--color-surface)] text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-accent)]"
          >
            {theme === "dark" ? <Moon className="size-4" /> : <Sun className="size-4" />}
          </button>
        </div>
      </header>

      {/* Slide stage */}
      <main className="relative grid min-h-screen place-items-center px-8 pt-20 pb-24 sm:px-16">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.section
            key={slideIndex}
            custom={direction}
            initial={{ opacity: 0, x: direction * 40, filter: "blur(4px)" }}
            animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, x: -direction * 40, filter: "blur(4px)" }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto w-full max-w-4xl"
          >
            {slide.heading ? (
              <p className="mb-6 font-[family-name:var(--font-geist-mono)] text-[10px] font-semibold uppercase tracking-[0.32em] text-[var(--color-accent)]">
                {String(slideIndex + 1).padStart(2, "0")} · {slide.heading}
              </p>
            ) : null}
            <div className="space-y-5">
              {slide.body.split(/\n\n+/).map((para, i) => (
                <p
                  key={i}
                  className="font-[family-name:var(--font-display)] text-2xl leading-snug text-[var(--color-text-primary)] sm:text-3xl"
                >
                  {para}
                </p>
              ))}
            </div>
          </motion.section>
        </AnimatePresence>
      </main>

      {/* Bottom controls */}
      <footer className="absolute inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t border-[var(--color-line)] bg-[var(--color-bg)]/80 px-6 py-3 backdrop-blur-md">
        <Button
          onClick={prev}
          disabled={slideIndex === 0}
          variant="outline"
          size="sm"
        >
          <ArrowLeft className="size-3.5" /> Prev
        </Button>

        {/* Progress dots */}
        <div className="flex items-center gap-1.5">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => {
                setDirection(i > slideIndex ? 1 : -1);
                setSlideIndex(i);
              }}
              aria-label={`Go to slide ${i + 1}`}
              className="h-1.5 rounded-full transition-all"
              style={{
                width: i === slideIndex ? 24 : 8,
                background:
                  i === slideIndex
                    ? "var(--color-accent)"
                    : "var(--color-line-strong)",
              }}
            />
          ))}
        </div>

        <Button
          onClick={next}
          disabled={slideIndex === slides.length - 1}
          variant="primary"
          size="sm"
        >
          Next <ArrowRight className="size-3.5" />
        </Button>
      </footer>
    </div>
  );
}

/* === Presenter selector — choose voice/video before display === */
function PresenterPicker({
  voices,
  videos,
  onChoose,
  onCancel,
}: {
  voices: ReturnType<typeof useStore>["voices"];
  videos: ReturnType<typeof useStore>["videos"];
  onChoose: (
    mode: "voice" | "video" | "text",
    ids?: { voiceId?: string; videoId?: string },
  ) => void;
  onCancel: () => void;
}) {
  const [stage, setStage] = useState<"choose" | "voice" | "video">("choose");
  const [voiceId, setVoiceId] = useState<string | undefined>(voices[0]?.id);
  const [videoId, setVideoId] = useState<string | undefined>(videos[0]?.id);

  return (
    <div className="grid min-h-screen place-items-center bg-[var(--color-bg)] px-6 text-[var(--color-text-primary)]">
      <div className="surface w-full max-w-xl rounded-[var(--radius-card)] p-8">
        <div className="mb-6 flex items-center justify-between">
          <span className="font-[family-name:var(--font-geist-mono)] text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--color-text-tertiary)]">
            <span className="rec-dot mr-2 inline-block" style={{ width: 5, height: 5 }} />
            Display Setup
          </span>
          <button
            onClick={onCancel}
            aria-label="Cancel"
            className="grid size-8 place-items-center rounded text-[var(--color-text-tertiary)] hover:bg-[var(--color-surface-2)] hover:text-[var(--color-text-primary)]"
          >
            <X className="size-4" />
          </button>
        </div>

        {stage === "choose" && (
          <>
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight">
              How do you want to present?
            </h2>
            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
              Pick a presenter. You can change this any time.
            </p>
            <div className="mt-6 grid gap-3">
              <PresenterChoice
                icon={<Mic className="size-5" />}
                title="Voice"
                body="Read the pitch with one of your saved voices and a guided cursor."
                tone="#FF9166"
                onClick={() => setStage("voice")}
              />
              <PresenterChoice
                icon={<VideoIc className="size-5" />}
                title="Video"
                body="Project a cloned face delivering the pitch in your chosen voice."
                tone="#7B8CFF"
                onClick={() => setStage("video")}
              />
              <PresenterChoice
                icon={
                  <span className="font-[family-name:var(--font-geist-mono)] text-xs font-bold">
                    Aa
                  </span>
                }
                title="Just text"
                body="Display the pitch slide-by-slide. No AI presenter."
                tone="#4FB89C"
                onClick={() => onChoose("text")}
              />
            </div>
          </>
        )}

        {stage === "voice" && (
          <>
            <button
              onClick={() => setStage("choose")}
              className="mb-3 inline-flex items-center gap-1.5 font-[family-name:var(--font-geist-mono)] text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)]"
            >
              <ArrowLeft className="size-3" /> Back
            </button>
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight">
              Pick a voice
            </h2>
            <div className="mt-5 space-y-2">
              {voices.length === 0 ? (
                <p className="text-sm text-[var(--color-text-secondary)]">
                  No voices saved yet.{" "}
                  <a className="text-[var(--color-accent)] underline" href="/voice">
                    Create one
                  </a>
                  .
                </p>
              ) : (
                voices.map((v) => (
                  <button
                    key={v.id}
                    onClick={() => setVoiceId(v.id)}
                    className={`flex w-full items-center justify-between rounded border px-4 py-3 text-left transition-colors ${
                      voiceId === v.id
                        ? "border-[var(--color-accent)] bg-[var(--color-surface-2)]"
                        : "border-[var(--color-line)] bg-[var(--color-surface)] hover:border-[var(--color-line-bright)]"
                    }`}
                  >
                    <div>
                      <p className="text-sm font-semibold">{v.name}</p>
                      {v.descriptor ? (
                        <p className="mt-0.5 font-[family-name:var(--font-geist-mono)] text-[10px] uppercase tracking-[0.14em] text-[var(--color-text-tertiary)]">
                          {v.descriptor}
                        </p>
                      ) : null}
                    </div>
                    {voiceId === v.id ? (
                      <span className="font-[family-name:var(--font-geist-mono)] text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--color-accent)]">
                        Picked
                      </span>
                    ) : null}
                  </button>
                ))
              )}
            </div>
            <Button
              onClick={() => onChoose("voice", { voiceId })}
              variant="primary"
              size="lg"
              className="mt-5 w-full"
              disabled={!voiceId}
            >
              Begin presenting
            </Button>
          </>
        )}

        {stage === "video" && (
          <>
            <button
              onClick={() => setStage("choose")}
              className="mb-3 inline-flex items-center gap-1.5 font-[family-name:var(--font-geist-mono)] text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)]"
            >
              <ArrowLeft className="size-3" /> Back
            </button>
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight">
              Pick a video
            </h2>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {videos.length === 0 ? (
                <p className="col-span-3 text-sm text-[var(--color-text-secondary)]">
                  No videos yet.{" "}
                  <a className="text-[var(--color-accent)] underline" href="/video">
                    Create one
                  </a>
                  .
                </p>
              ) : (
                videos.map((v) => (
                  <button
                    key={v.id}
                    onClick={() => setVideoId(v.id)}
                    className={`overflow-hidden rounded border text-left transition-colors ${
                      videoId === v.id
                        ? "border-[var(--color-accent)]"
                        : "border-[var(--color-line)] hover:border-[var(--color-line-bright)]"
                    }`}
                  >
                    <div className="aspect-square bg-[var(--color-surface-2)]" />
                    <div className="border-t border-[var(--color-line)] bg-[var(--color-surface)] p-2">
                      <p className="truncate text-xs font-semibold">{v.name}</p>
                    </div>
                  </button>
                ))
              )}
            </div>
            <Button
              onClick={() => onChoose("video", { videoId })}
              variant="primary"
              size="lg"
              className="mt-5 w-full"
              disabled={!videoId}
            >
              Begin presenting
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

function PresenterChoice({
  icon,
  title,
  body,
  tone,
  onClick,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
  tone: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="group flex items-start gap-4 rounded border border-[var(--color-line)] bg-[var(--color-surface)] p-4 text-left transition-colors hover:border-[var(--color-line-bright)]"
    >
      <span
        className="grid size-10 shrink-0 place-items-center rounded text-white"
        style={{ background: tone }}
      >
        {icon}
      </span>
      <div className="flex-1">
        <p className="text-sm font-semibold text-[var(--color-text-primary)]">
          {title}
        </p>
        <p className="mt-0.5 text-xs leading-relaxed text-[var(--color-text-secondary)]">
          {body}
        </p>
      </div>
      <ArrowRight className="size-4 self-center text-[var(--color-text-tertiary)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--color-text-primary)]" />
    </button>
  );
}
