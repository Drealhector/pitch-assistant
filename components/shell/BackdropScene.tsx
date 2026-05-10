"use client";

import { useEffect, useState } from "react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

/**
 * BackdropScene — Stage Black version.
 *
 * No gradients. Just a sparse audience-dot grid that flickers softly
 * (like an audience in a darkened theater) and a single sweep line
 * that traces across the stage every ~12s. The visual heavy lifting
 * is now done by typography, not decoration.
 *
 * Positioned with z-index: 0 so it sits above the body background but
 * below any content with z-index > 0. NO body::before or AppShell stacking
 * contexts can trap it.
 */
export function BackdropScene({
  intensity = "full",
}: {
  intensity?: "full" | "muted" | "static";
}) {
  const prefersReducedMotion = usePrefersReducedMotion();

  if (prefersReducedMotion || intensity === "static") {
    return <StaticBackdrop />;
  }

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 overflow-hidden"
      style={{ zIndex: 0 }}
    >
      <AudienceGrid intensity={intensity} />
      {intensity === "full" ? <SweepLine /> : null}
    </div>
  );
}

/* === Audience as a sparse 1px dot grid: occupies bottom 80% of viewport, top 20% clean === */
function AudienceGrid({ intensity }: { intensity: "full" | "muted" }) {
  // Generate dot positions only on client to avoid SSR/CSR mismatch.
  const [dots, setDots] = useState<Array<{ x: number; y: number; delay: number }>>([]);

  useEffect(() => {
    const cols = intensity === "full" ? 70 : 50;
    const rows = intensity === "full" ? 36 : 24;
    const arr: Array<{ x: number; y: number; delay: number }> = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = (c / (cols - 1)) * 100;
        // Top 20% of viewport stays clean → start at y = 20%, fill to 100%
        const y = 20 + (r / (rows - 1)) * 78;
        const delay = (r * 0.12 + c * 0.05) % 4;
        arr.push({ x, y, delay });
      }
    }
    setDots(arr);
  }, [intensity]);

  return (
    <div className="absolute inset-0">
      {dots.map((d, i) => (
        <span
          key={i}
          className="absolute rounded-full"
          style={{
            left: `${d.x}%`,
            top: `${d.y}%`,
            width: 1.5,
            height: 1.5,
            background: "var(--color-text-tertiary)",
            opacity: 0.32,
            animation: "audience-flicker 4s ease-in-out infinite",
            animationDelay: `${d.delay}s`,
            transform: "translate(-50%, -50%)",
          }}
        />
      ))}
    </div>
  );
}

/* === Sweep line — a single horizontal line moving slowly across the stage === */
function SweepLine() {
  return (
    <div
      className="absolute inset-x-0 overflow-hidden"
      style={{ top: "30%", height: "1px" }}
    >
      <div
        className="h-px w-1/3"
        style={{
          background:
            "linear-gradient(90deg, transparent 0%, var(--color-accent) 50%, transparent 100%)",
          opacity: 0.4,
          animation: "sweep 14s linear infinite",
        }}
      />
    </div>
  );
}

function StaticBackdrop() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 overflow-hidden"
      style={{ zIndex: 0 }}
    />
  );
}
