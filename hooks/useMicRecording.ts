/**
 * Microphone recording hook — capture audio for audience question transcription.
 *
 * Wraps browser MediaRecorder. Returns a recorded Blob ready to POST to
 * the `/api/transcribe` endpoint.
 *
 * Fully browser-side. No env vars or API keys needed.
 */

"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type RecordingStatus = "idle" | "recording" | "stopping" | "error";

export type UseMicRecordingResult = {
  status: RecordingStatus;
  /** Last error message, if any. */
  error: string | null;
  /** Begin recording. Resolves once the stream is active. */
  start: () => Promise<void>;
  /** Stop recording and resolve with the captured Blob. */
  stop: () => Promise<Blob>;
};

export function useMicRecording(): UseMicRecordingResult {
  const [status, setStatus] = useState<RecordingStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const stopResolverRef = useRef<((b: Blob) => void) | null>(null);

  // Stop any active stream on unmount to release the mic.
  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const start = useCallback(async () => {
    setError(null);
    chunksRef.current = [];
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      // Prefer WebM/Opus — Whisper handles it directly.
      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : MediaRecorder.isTypeSupported("audio/webm")
          ? "audio/webm"
          : undefined;

      const recorder = new MediaRecorder(
        stream,
        mimeType ? { mimeType } : undefined,
      );
      recorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const type = recorder.mimeType || "audio/webm";
        const blob = new Blob(chunksRef.current, { type });
        streamRef.current?.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        recorderRef.current = null;
        setStatus("idle");
        stopResolverRef.current?.(blob);
        stopResolverRef.current = null;
      };
      recorder.onerror = (e) => {
        setError(String((e as ErrorEvent).error ?? "Recorder error"));
        setStatus("error");
      };

      recorder.start();
      setStatus("recording");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Mic access denied");
      setStatus("error");
      throw e;
    }
  }, []);

  const stop = useCallback(async (): Promise<Blob> => {
    return new Promise<Blob>((resolve, reject) => {
      const recorder = recorderRef.current;
      if (!recorder) {
        reject(new Error("Not recording"));
        return;
      }
      stopResolverRef.current = resolve;
      setStatus("stopping");
      try {
        recorder.stop();
      } catch (e) {
        reject(e instanceof Error ? e : new Error(String(e)));
      }
    });
  }, []);

  return { status, error, start, stop };
}
