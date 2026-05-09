"use client";

import { useState } from "react";
import { Button } from "@/components/shared/Button";

type Props = {
  /** Toggle Q&A mode on/off. While on, the conductor records audience audio instead of advancing segments. */
  active: boolean;
  onToggle: (active: boolean) => void;
  /** Fired when the user wants to capture an audience question. */
  onRecordStart: () => void;
  onRecordStop: () => void;
  /** Latest transcribed audience question, if any. */
  lastTranscript: string | null;
  /** Send the current transcript to the LLM and ask the avatar to answer. */
  onSubmit: () => void;
  /** Recording / loading / answering state. */
  state: "idle" | "recording" | "transcribing" | "answering";
};

export function QAMode({
  active,
  onToggle,
  onRecordStart,
  onRecordStop,
  lastTranscript,
  onSubmit,
  state,
}: Props) {
  const [editable, setEditable] = useState<string>(lastTranscript ?? "");

  return (
    <div className="rounded-md border border-zinc-200 p-4 dark:border-zinc-800">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold">Audience Q&amp;A</h3>
        <Button
          variant={active ? "danger" : "secondary"}
          onClick={() => onToggle(!active)}
        >
          {active ? "End Q&A mode" : "Enter Q&A mode"}
        </Button>
      </div>

      {active && (
        <div className="flex flex-col gap-3">
          <Button
            variant="primary"
            onMouseDown={onRecordStart}
            onMouseUp={onRecordStop}
            onMouseLeave={onRecordStop}
            disabled={state === "transcribing" || state === "answering"}
          >
            {state === "recording"
              ? "Recording… release to stop"
              : "Hold to record audience question"}
          </Button>

          <textarea
            value={editable}
            onChange={(e) => setEditable(e.target.value)}
            placeholder="Transcribed question will appear here. You can edit before submitting."
            rows={3}
            className="w-full rounded-md border border-zinc-200 bg-white p-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          />

          <Button
            variant="primary"
            onClick={onSubmit}
            disabled={!editable.trim() || state === "answering"}
          >
            {state === "answering" ? "Hector is answering…" : "Send to Hector"}
          </Button>
        </div>
      )}
    </div>
  );
}
