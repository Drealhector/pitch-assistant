"use client";

import { useDropzone } from "react-dropzone";
import { motion, AnimatePresence } from "motion/react";
import {
  FileText,
  Mic,
  Square,
  Upload,
  X,
  Loader2,
  Image as ImageIcon,
  FileAudio,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

export type PendingMaterial = {
  id: string;
  kind: "file" | "voicenote" | "text";
  name: string;
  mimeType?: string;
  content?: string;
  size?: number;
};

type Props = {
  onAdd: (material: PendingMaterial) => void;
  onRemove: (id: string) => void;
  pending: PendingMaterial[];
};

const MAX_FILE_SIZE = 25 * 1024 * 1024;

export function UploadDock({ onAdd, onRemove, pending }: Props) {
  const [recordingState, setRecordingState] = useState<
    "idle" | "recording" | "transcribing"
  >("idle");
  const [seconds, setSeconds] = useState(0);
  const mediaRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    multiple: true,
    maxSize: MAX_FILE_SIZE,
    onDrop: async (accepted, rejected) => {
      for (const f of accepted) {
        const id = `mat_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
        let content: string | undefined;
        if (f.type.startsWith("text/") || f.name.match(/\.(md|txt|json|csv)$/i)) {
          try {
            content = await f.text();
          } catch {
            /* skip */
          }
        }
        onAdd({
          id,
          kind: "file",
          name: f.name,
          mimeType: f.type,
          size: f.size,
          content,
        });
      }
      if (rejected.length) {
        alert(
          rejected
            .map(
              (r) =>
                `${r.file.name}: ${r.errors.map((e) => e.message).join(", ")}`,
            )
            .join("\n"),
        );
      }
    },
  });

  async function startRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = async () => {
        streamRef.current?.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        await transcribeAndAdd(blob);
      };
      mediaRef.current = recorder;
      recorder.start();
      setSeconds(0);
      setRecordingState("recording");
      intervalRef.current = setInterval(() => {
        setSeconds((s) => s + 1);
      }, 1000);
    } catch {
      alert("Mic permission required to record a voice note.");
    }
  }

  function stopRecording() {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (mediaRef.current?.state === "recording") {
      mediaRef.current.stop();
    }
    setRecordingState("transcribing");
  }

  async function transcribeAndAdd(blob: Blob) {
    try {
      const fd = new FormData();
      fd.append("audio", blob, "voicenote.webm");
      const res = await fetch("/api/voicenote/transcribe", {
        method: "POST",
        body: fd,
      });
      const data = (await res.json()) as { transcript?: string; error?: string };
      const transcript = data.transcript ?? "(transcription failed)";
      const id = `mat_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
      onAdd({
        id,
        kind: "voicenote",
        name: `Voice note · ${seconds}s`,
        content: transcript,
      });
    } catch (err) {
      alert(
        `Transcription failed: ${err instanceof Error ? err.message : "unknown"}`,
      );
    } finally {
      setRecordingState("idle");
      setSeconds(0);
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-stretch gap-2">
        <div
          {...getRootProps({
            className: cn(
              "relative flex flex-1 min-w-0 items-center gap-3 rounded-[var(--radius-button)] border-2 border-dashed px-4 py-3 transition-colors cursor-pointer",
              isDragActive
                ? "border-[var(--color-accent)] bg-[var(--color-surface)]"
                : "border-[var(--color-line-strong)] bg-[var(--color-surface)] hover:border-[var(--color-line-bright)] hover:bg-[var(--color-surface-2)]",
            ),
          })}
        >
          <input {...getInputProps()} />
          <span
            className={cn(
              "grid size-9 shrink-0 place-items-center rounded border transition-colors",
              isDragActive
                ? "border-[var(--color-accent)] bg-[var(--color-accent)] text-white"
                : "border-[var(--color-line-strong)] bg-[var(--color-bg)] text-[var(--color-text-primary)]",
            )}
          >
            <Upload className="size-4" strokeWidth={2.4} />
          </span>
          <p className="text-xs leading-snug text-[var(--color-text-secondary)]">
            <span className="font-semibold text-[var(--color-text-primary)]">
              Drop files here
            </span>{" "}
            <span className="hidden sm:inline">
              — deck, doc, transcript, anything that helps —
            </span>
            <span className="sm:hidden"> — </span>
            or click to choose
          </p>
        </div>

        <button
          onClick={
            recordingState === "recording" ? stopRecording : startRecording
          }
          disabled={recordingState === "transcribing"}
          className={cn(
            "inline-flex shrink-0 items-center gap-2 rounded-[var(--radius-button)] border-2 px-4 py-3 font-[family-name:var(--font-geist-mono)] text-[10px] font-semibold tracking-[0.18em] uppercase transition-colors",
            recordingState === "recording"
              ? "border-[var(--color-accent)] bg-[var(--color-accent)] text-white"
              : "border-[var(--color-line-strong)] bg-[var(--color-surface)] text-[var(--color-text-primary)] hover:border-[var(--color-line-bright)] hover:bg-[var(--color-surface-2)]",
            recordingState === "transcribing" && "opacity-60",
          )}
        >
          {recordingState === "transcribing" ? (
            <>
              <Loader2 className="size-4 animate-spin" /> Transcribing
            </>
          ) : recordingState === "recording" ? (
            <>
              <Square className="size-3.5 fill-current" />
              {seconds}s
            </>
          ) : (
            <>
              <Mic className="size-3.5" />
              Voice note
            </>
          )}
        </button>
      </div>

      <AnimatePresence>
        {pending.length > 0 ? (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="flex flex-wrap gap-2 overflow-hidden"
          >
            {pending.map((m) => (
              <MaterialChip
                key={m.id}
                material={m}
                onRemove={() => onRemove(m.id)}
              />
            ))}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function MaterialChip({
  material,
  onRemove,
}: {
  material: PendingMaterial;
  onRemove: () => void;
}) {
  const Icon =
    material.kind === "voicenote"
      ? FileAudio
      : material.mimeType?.startsWith("image/")
        ? ImageIcon
        : FileText;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92, y: 8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ type: "spring", stiffness: 380, damping: 26 }}
      className="group inline-flex items-center gap-2 rounded border border-[var(--color-line-strong)] bg-[var(--color-bg)] py-1 pl-2 pr-1 text-xs text-[var(--color-text-primary)]"
    >
      <Icon className="size-3 text-[var(--color-text-tertiary)]" />
      <span className="max-w-[160px] truncate">{material.name}</span>
      <button
        onClick={onRemove}
        className="grid size-5 place-items-center rounded text-[var(--color-text-tertiary)] hover:bg-[var(--color-surface)] hover:text-[var(--color-text-primary)]"
        aria-label="Remove"
      >
        <X className="size-3" />
      </button>
    </motion.div>
  );
}
