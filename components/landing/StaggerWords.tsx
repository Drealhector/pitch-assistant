"use client";

import { motion, type Variants } from "motion/react";
import { type ElementType } from "react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

type StaggerWordsProps = {
  text: string;
  as?: "h1" | "h2" | "h3" | "p" | "div";
  className?: string;
  /** Trigger threshold — what fraction must be in viewport. */
  amount?: number;
  /** Stagger delay between words. */
  stagger?: number;
};

const container: Variants = {
  hidden: {},
  show: ({ stagger }: { stagger: number }) => ({
    transition: { staggerChildren: stagger },
  }),
};

const word: Variants = {
  hidden: { y: 28, opacity: 0, filter: "blur(8px)" },
  show: {
    y: 0,
    opacity: 1,
    filter: "blur(0px)",
    transition: { duration: 0.65, ease: [0.16, 1, 0.3, 1] },
  },
};

export function StaggerWords({
  text,
  as = "p",
  className,
  amount = 0.4,
  stagger = 0.05,
}: StaggerWordsProps) {
  const reduced = usePrefersReducedMotion();
  const tokens = text.split(/(\s+)/);

  if (reduced) {
    const Static = as as ElementType;
    return <Static className={className}>{text}</Static>;
  }

  // motion components are typed differently per element — pull from the namespace dynamically.
  const Tag = motion[as] as React.ComponentType<
    React.HTMLAttributes<HTMLElement> & {
      variants?: Variants;
      initial?: string;
      whileInView?: string;
      viewport?: { once?: boolean; amount?: number };
      custom?: unknown;
      "aria-label"?: string;
    }
  >;

  return (
    <Tag
      className={className}
      variants={container}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount }}
      custom={{ stagger }}
      aria-label={text}
    >
      {tokens.map((tok, i) =>
        /^\s+$/.test(tok) ? (
          <span key={i} aria-hidden>
            {tok}
          </span>
        ) : (
          <motion.span
            key={i}
            variants={word}
            style={{
              display: "inline-block",
              willChange: "transform, opacity, filter",
            }}
            aria-hidden
          >
            {tok}
          </motion.span>
        ),
      )}
    </Tag>
  );
}
