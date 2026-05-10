"use client";

import { motion, useTransform, type MotionValue } from "motion/react";

type Feature = {
  num: string;
  title: string;
  body: string;
};

type Props = {
  /** Drives the visibility (0..1) — usually a layer's `intensity` from useStageScroll. */
  intensity: MotionValue<number>;
  tone: string;
  kicker: string;
  headline: string;
  features: Feature[];
};

/**
 * LayerFeatures — Telnyx-style numbered feature list that appears next to
 * the active mic layer. Title + 4 features, with each feature staggered
 * in via opacity tied to scroll intensity.
 */
export function LayerFeatures({
  intensity,
  tone,
  kicker,
  headline,
  features,
}: Props) {
  // Tie this whole panel's visibility to the layer's intensity
  const opacity = useTransform(intensity, [0, 0.6, 1], [0, 0.6, 1]);
  const x = useTransform(intensity, [0, 1], [-20, 0]);

  return (
    <motion.aside
      style={{ opacity, x }}
      className="pointer-events-none flex flex-col gap-4"
    >
      {/* Kicker + accent */}
      <div className="flex items-center gap-2">
        <span
          className="size-2 rounded-full"
          style={{ background: tone, boxShadow: `0 0 12px ${tone}` }}
        />
        <span
          className="font-[family-name:var(--font-geist-mono)] text-[10px] font-semibold tracking-[0.22em] uppercase"
          style={{ color: tone }}
        >
          {kicker}
        </span>
      </div>

      {/* Headline */}
      <h3 className="font-[family-name:var(--font-geist-mono)] text-2xl font-semibold leading-tight tracking-[-0.02em] text-[var(--color-text-primary)]">
        {headline}
      </h3>

      {/* Features */}
      <ul className="mt-2 space-y-3">
        {features.map((f, i) => (
          <FeatureRow
            key={f.num}
            feature={f}
            tone={tone}
            intensity={intensity}
            i={i}
            total={features.length}
          />
        ))}
      </ul>
    </motion.aside>
  );
}

function FeatureRow({
  feature,
  tone,
  intensity,
  i,
  total,
}: {
  feature: Feature;
  tone: string;
  intensity: MotionValue<number>;
  i: number;
  total: number;
}) {
  // Stagger: each feature lights up sequentially as intensity rises.
  const start = 0.15 + (i / total) * 0.55;
  const opacity = useTransform(intensity, [start - 0.1, start, 1], [0, 0.55, 1]);
  const y = useTransform(intensity, [start - 0.1, start], [10, 0]);

  return (
    <motion.li
      style={{ opacity, y }}
      className="grid grid-cols-[auto_1fr] items-baseline gap-3 border-t border-[var(--color-line)] pt-3"
    >
      <span
        className="font-[family-name:var(--font-geist-mono)] text-[10px] font-semibold tracking-[0.22em]"
        style={{ color: tone }}
      >
        {feature.num}
      </span>
      <div>
        <p className="text-[14px] font-semibold text-[var(--color-text-primary)]">
          {feature.title}
        </p>
        <p className="mt-0.5 text-[12px] leading-relaxed text-[var(--color-text-secondary)]">
          {feature.body}
        </p>
      </div>
    </motion.li>
  );
}
