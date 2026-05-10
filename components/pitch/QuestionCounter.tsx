"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/cn";

export function QuestionCounter({
  asked,
  max = 10,
}: {
  asked: number;
  max?: number;
}) {
  const display = Math.min(asked, max);
  return (
    <div className="inline-flex items-center gap-3 border border-[var(--color-line-strong)] bg-[var(--color-surface)] px-3 py-1.5 rounded">
      <div className="flex items-center gap-1">
        {Array.from({ length: max }).map((_, i) => (
          <motion.span
            key={i}
            initial={false}
            animate={{
              backgroundColor:
                i < display
                  ? "var(--color-accent)"
                  : "var(--color-line-strong)",
              scale: i === display - 1 ? 1.4 : 1,
            }}
            transition={{ duration: 0.25 }}
            className={cn("h-1.5 w-2 rounded-sm")}
          />
        ))}
      </div>
      <span className="font-[family-name:var(--font-geist-mono)] text-[10px] font-semibold tracking-[0.18em] uppercase text-[var(--color-text-primary)]">
        Q {String(display).padStart(2, "0")}{" "}
        <span className="text-[var(--color-text-tertiary)]">/ {max}</span>
      </span>
    </div>
  );
}
