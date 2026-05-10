"use client";

import { useCallback, useRef, useState } from "react";

export type ChatStreamEvent =
  | { type: "delta"; text: string }
  | { type: "ready"; reason: string }
  | { type: "done" }
  | { type: "error"; message: string };

export function useStreamingChat() {
  const [text, setText] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [readyToGenerate, setReadyToGenerate] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const stop = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsStreaming(false);
  }, []);

  const stream = useCallback(
    async (
      url: string,
      body: unknown,
      options?: { onComplete?: (text: string) => void },
    ): Promise<string> => {
      setText("");
      setError(null);
      setReadyToGenerate(false);
      setIsStreaming(true);
      const ac = new AbortController();
      abortRef.current = ac;

      let accumulated = "";

      try {
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
          signal: ac.signal,
        });

        if (!res.ok || !res.body) {
          throw new Error(`Request failed: ${res.status}`);
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          // SSE frame parsing
          const frames = buffer.split("\n\n");
          buffer = frames.pop() ?? "";
          for (const frame of frames) {
            const lines = frame.split("\n");
            let event = "message";
            let data = "";
            for (const line of lines) {
              if (line.startsWith("event:")) event = line.slice(6).trim();
              if (line.startsWith("data:")) data += line.slice(5).trim();
            }
            if (!data) continue;
            try {
              const parsed = JSON.parse(data);
              if (event === "delta" && parsed.text) {
                accumulated += parsed.text;
                setText(accumulated);
              } else if (event === "ready") {
                setReadyToGenerate(true);
              } else if (event === "error") {
                setError(parsed.message ?? "Unknown error");
              }
            } catch {
              /* skip malformed frame */
            }
          }
        }

        options?.onComplete?.(accumulated);
        setIsStreaming(false);
        return accumulated;
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          // user-initiated stop
          setIsStreaming(false);
          return accumulated;
        }
        const message = err instanceof Error ? err.message : "Unknown error";
        setError(message);
        setIsStreaming(false);
        throw err;
      }
    },
    [],
  );

  const reset = useCallback(() => {
    setText("");
    setError(null);
    setReadyToGenerate(false);
  }, []);

  return { text, isStreaming, error, readyToGenerate, stream, stop, reset };
}
