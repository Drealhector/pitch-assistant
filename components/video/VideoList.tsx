"use client";

import { motion } from "motion/react";
import { Play, Pause, Trash2, Sparkles, Check, Camera } from "lucide-react";
import { useState } from "react";
import {
  type Video,
  type Voice,
  useStore,
  useVideos,
  useVoices,
} from "@/lib/store/LocalStore";
import { cn } from "@/lib/cn";

type Props = {
  selectedId?: string;
  onSelect?: (video: Video) => void;
};

export function VideoList({ selectedId, onSelect }: Props) {
  const videos = useVideos();
  const voices = useVoices();
  const { removeVideo, setVideoVoice } = useStore();

  const cloned = videos.filter((v) => v.source === "cloned");
  const templates = videos.filter((v) => v.source === "template");

  if (videos.length === 0) {
    return (
      <p className="font-[family-name:var(--font-geist-mono)] text-[11px] uppercase tracking-[0.22em] text-[var(--color-text-tertiary)]">
        No videos yet.
      </p>
    );
  }

  return (
    <div className="space-y-8">
      {cloned.length > 0 && (
        <Section title="Cloned" icon={<Sparkles className="size-3" />}>
          <Grid>
            {cloned.map((video, i) => (
              <VideoCard
                key={video.id}
                video={video}
                index={i}
                voices={voices}
                selected={selectedId === video.id}
                onSelect={onSelect}
                onRemove={removeVideo}
                onPickVoice={(vid) => setVideoVoice(video.id, vid)}
              />
            ))}
          </Grid>
        </Section>
      )}

      {templates.length > 0 && (
        <Section title="Templates" icon={<Camera className="size-3" />}>
          <Grid>
            {templates.map((video, i) => (
              <VideoCard
                key={video.id}
                video={video}
                index={i}
                voices={voices}
                selected={selectedId === video.id}
                onSelect={onSelect}
                onPickVoice={(vid) => setVideoVoice(video.id, vid)}
              />
            ))}
          </Grid>
        </Section>
      )}
    </div>
  );
}

function Section({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div>
      <h3 className="mb-4 inline-flex items-center gap-2 font-[family-name:var(--font-geist-mono)] text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--color-text-tertiary)]">
        {icon}
        {title}
      </h3>
      {children}
    </div>
  );
}

function Grid({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
  );
}

function VideoCard({
  video,
  index,
  voices,
  selected,
  onSelect,
  onRemove,
  onPickVoice,
}: {
  video: Video;
  index: number;
  voices: Voice[];
  selected?: boolean;
  onSelect?: (v: Video) => void;
  onRemove?: (id: string) => void;
  onPickVoice: (voiceId: string | undefined) => void;
}) {
  const [isPlaying, setIsPlaying] = useState(false);
  const linkedVoice = voices.find((v) => v.id === video.voiceId);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.04, ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        "group relative overflow-hidden rounded border transition-colors",
        selected
          ? "border-[var(--color-accent)]"
          : "border-[var(--color-line)] hover:border-[var(--color-line-bright)]",
      )}
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-[var(--color-bg-elevated)]">
        <FakeVideoFrame name={video.name} />

        <button
          onClick={() => setIsPlaying((p) => !p)}
          className="absolute inset-0 grid place-items-center bg-[var(--color-bg)]/40 opacity-0 transition-opacity hover:opacity-100"
          aria-label={isPlaying ? "Pause preview" : "Play preview"}
        >
          <span className="grid size-12 place-items-center rounded-full border border-[var(--color-line-bright)] bg-[var(--color-bg)]/85 backdrop-blur transition-transform hover:scale-110">
            {isPlaying ? (
              <Pause className="size-4 text-[var(--color-text-primary)]" />
            ) : (
              <Play className="ml-0.5 size-4 text-[var(--color-text-primary)]" />
            )}
          </span>
        </button>

        <div className="absolute left-3 top-3 flex items-center gap-2">
          {video.source === "cloned" ? (
            <span className="inline-flex items-center gap-1 rounded-sm border border-[var(--color-accent)] bg-[var(--color-accent)]/15 px-1.5 py-0.5 font-[family-name:var(--font-geist-mono)] text-[9px] font-semibold uppercase tracking-[0.18em] text-[var(--color-accent)] backdrop-blur-md">
              <Sparkles className="size-2.5" /> Cloned
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-sm border border-[var(--color-line-strong)] bg-black/35 px-1.5 py-0.5 font-[family-name:var(--font-geist-mono)] text-[9px] font-semibold uppercase tracking-[0.18em] text-white backdrop-blur-md">
              Template
            </span>
          )}
        </div>

        {linkedVoice ? (
          <div className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-sm border border-[var(--color-line-strong)] bg-black/40 px-2 py-1 font-[family-name:var(--font-geist-mono)] text-[10px] font-semibold uppercase tracking-[0.18em] text-white backdrop-blur-md">
            <span className="size-1.5 rounded-full bg-[var(--color-accent)]" />
            {linkedVoice.name}
          </div>
        ) : null}

        {selected ? (
          <div className="absolute right-3 top-3 grid size-7 place-items-center rounded-full bg-[var(--color-accent)] text-white">
            <Check className="size-4" strokeWidth={3} />
          </div>
        ) : null}
      </div>

      <div className="border-t border-[var(--color-line)] bg-[var(--color-surface)] p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[var(--color-text-primary)]">
              {video.name}
            </p>
            {video.descriptor ? (
              <p className="mt-0.5 truncate font-[family-name:var(--font-geist-mono)] text-[10px] uppercase tracking-[0.14em] text-[var(--color-text-tertiary)]">
                {video.descriptor}
              </p>
            ) : null}
          </div>
          {onRemove && video.source === "cloned" ? (
            <button
              onClick={() => onRemove(video.id)}
              className="grid size-7 shrink-0 place-items-center rounded text-[var(--color-text-tertiary)] hover:bg-[var(--color-bg)] hover:text-[var(--color-accent)]"
              aria-label="Remove video"
            >
              <Trash2 className="size-3.5" />
            </button>
          ) : null}
        </div>

        <div className="mt-3 flex items-center gap-2">
          <select
            value={video.voiceId ?? ""}
            onChange={(e) => onPickVoice(e.target.value || undefined)}
            className="h-8 flex-1 rounded border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-2 font-[family-name:var(--font-geist-mono)] text-[11px] uppercase tracking-[0.14em] text-[var(--color-text-primary)] focus:border-[var(--color-accent)] focus:outline-none"
          >
            <option value="">No voice linked</option>
            {voices.map((voice) => (
              <option key={voice.id} value={voice.id}>
                {voice.name}
                {voice.source === "cloned" ? " · Cloned" : ""}
              </option>
            ))}
          </select>
          {onSelect ? (
            <button
              onClick={() => onSelect(video)}
              className={cn(
                "inline-flex h-8 items-center rounded border px-3 font-[family-name:var(--font-geist-mono)] text-[10px] font-semibold uppercase tracking-[0.18em] transition-colors",
                selected
                  ? "border-[var(--color-accent)] bg-[var(--color-accent)] text-white"
                  : "border-[var(--color-line-strong)] bg-[var(--color-bg)] text-[var(--color-text-primary)] hover:border-[var(--color-line-bright)]",
              )}
            >
              {selected ? "Picked" : "Use"}
            </button>
          ) : null}
        </div>
      </div>
    </motion.div>
  );
}

function FakeVideoFrame({ name }: { name: string }) {
  return (
    <div
      aria-hidden
      className="relative h-full w-full bg-[var(--color-bg-elevated)]"
    >
      {/* Solid grid pattern, no gradient */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(var(--color-line) 1px, transparent 1px), linear-gradient(90deg, var(--color-line) 1px, transparent 1px)",
          backgroundSize: "16px 16px",
          opacity: 0.3,
        }}
      />
      {/* Silhouette */}
      <svg
        viewBox="0 0 100 120"
        className="absolute inset-x-0 bottom-0 mx-auto h-[80%] w-auto"
      >
        <ellipse
          cx="50"
          cy="35"
          rx="18"
          ry="22"
          fill="var(--color-text-primary)"
          opacity="0.9"
        />
        <path
          d="M22 110 Q22 78 50 78 Q78 78 78 110 Z"
          fill="var(--color-text-primary)"
          opacity="0.9"
        />
      </svg>
      {/* Name plate */}
      <div className="absolute inset-x-3 top-3 inline-flex items-center gap-2 rounded-sm border border-[var(--color-line-strong)] bg-black/40 px-2 py-0.5 font-[family-name:var(--font-geist-mono)] text-[9px] font-semibold uppercase tracking-[0.18em] text-white backdrop-blur-md w-fit">
        <span className="size-1.5 rounded-full bg-[var(--color-accent)]" />
        {name}
      </div>
    </div>
  );
}
