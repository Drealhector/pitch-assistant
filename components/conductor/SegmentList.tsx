"use client";

import type { PitchSegment } from "@/lib/pitch-store";

type Props = {
  segments: PitchSegment[];
  currentIndex: number;
  onSelect: (index: number) => void;
};

export function SegmentList({ segments, currentIndex, onSelect }: Props) {
  return (
    <ol className="flex flex-col gap-1">
      {segments.map((segment, i) => {
        const isCurrent = i === currentIndex;
        return (
          <li key={segment.id}>
            <button
              type="button"
              onClick={() => onSelect(i)}
              className={`w-full rounded-md px-3 py-2 text-left text-sm transition-colors ${
                isCurrent
                  ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
                  : "bg-transparent text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
              }`}
            >
              <span className="mr-2 inline-block w-6 text-zinc-500">
                {i + 1}.
              </span>
              {segment.label}
            </button>
          </li>
        );
      })}
      {segments.length === 0 && (
        <li className="rounded-md border border-dashed border-zinc-300 px-3 py-2 text-sm text-zinc-500">
          No segments yet. Add some in the pitch editor.
        </li>
      )}
    </ol>
  );
}
