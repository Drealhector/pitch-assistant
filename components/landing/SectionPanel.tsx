"use client";

import Link from "next/link";
import { motion, useTransform, type MotionValue } from "motion/react";
import { ArrowRight } from "lucide-react";
import { StaggerWords } from "./StaggerWords";

type Tone = "voice" | "video" | "pitch" | "cta";

const toneStyles: Record<Tone, { accent: string; label: string; index: string }> = {
  voice: { accent: "#FF9166", label: "VOICE ASSISTANT", index: "01" },
  video: { accent: "#7B8CFF", label: "VIDEO ASSISTANT", index: "02" },
  pitch: { accent: "#4FB89C", label: "PITCH", index: "03" },
  cta: { accent: "#F5F1E8", label: "GO LIVE", index: "04" },
};

type Props = {
  tone: Tone;
  title: string;
  description: string;
  href?: string;
  ctaLabel?: string;
  icon?: React.ReactNode;
  /** Drives subtle scale + opacity tied to scroll progress (only when this layer is active). */
  intensity?: MotionValue<number>;
};

export function SectionPanel({
  tone,
  title,
  description,
  href,
  ctaLabel,
  icon,
  intensity,
}: Props) {
  const style = toneStyles[tone];
  // Always call the hook; use a fallback constant when intensity is absent.
  const fallback = useTransform(() => 1);
  const sourceIntensity = intensity ?? fallback;
  const scale = useTransform(sourceIntensity, [0, 1], [0.96, 1]);
  const motionStyle = intensity ? { scale } : undefined;

  return (
    <section className="flex min-h-screen items-center justify-end px-6 sm:px-10">
      <div className="w-full max-w-xl py-24">
        <motion.div style={motionStyle} className="space-y-7">
          {/* Module label row */}
          <div className="flex items-center gap-3 font-[family-name:var(--font-geist-mono)] text-[10px] tracking-[0.22em] uppercase">
            <span
              className="size-1.5 rounded-full"
              style={{
                background: style.accent,
                boxShadow: `0 0 10px ${style.accent}`,
              }}
            />
            <span className="text-[var(--color-text-tertiary)]">{style.index}</span>
            <span className="block h-px w-6 bg-[var(--color-line-strong)]" />
            <span className="text-[var(--color-text-primary)]">{style.label}</span>
          </div>

          {/* Realistic icon */}
          {icon ? <div className="-ml-1">{icon}</div> : null}

          {/* Title with word-by-word reveal */}
          <StaggerWords
            as="h2"
            text={title}
            className="font-[family-name:var(--font-geist-mono)] text-4xl font-semibold leading-[1.05] tracking-[-0.025em] text-[var(--color-text-primary)] sm:text-5xl"
          />

          {/* Description with quicker stagger */}
          <StaggerWords
            as="p"
            text={description}
            stagger={0.025}
            amount={0.3}
            className="max-w-lg text-base leading-relaxed text-[var(--color-text-secondary)] sm:text-lg"
          />

          {/* CTA */}
          {href ? (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{
                duration: 0.6,
                delay: 0.3,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              <Link
                href={href}
                className="group inline-flex items-center gap-3 rounded border-2 px-6 py-3 font-[family-name:var(--font-geist-mono)] text-[11px] font-semibold uppercase tracking-[0.22em] transition-colors"
                style={{
                  borderColor: style.accent,
                  color: style.accent,
                }}
              >
                <span>{ctaLabel ?? "OPEN"}</span>
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </motion.div>
          ) : null}
        </motion.div>
      </div>
    </section>
  );
}
