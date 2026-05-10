"use client";

import { motion, type Variants } from "motion/react";

const pageVariants: Variants = {
  rest: { y: 0, rotate: 0 },
  hover: {
    y: -3,
    rotate: 2.5,
    transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] },
  },
};

const cornerVariants: Variants = {
  rest: { x: 0, y: 0, opacity: 1 },
  hover: {
    x: 3,
    y: -3,
    opacity: 0.85,
    transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] },
  },
};

export function PitchIcon({ size = 96 }: { size?: number }) {
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      xmlns="http://www.w3.org/2000/svg"
      initial="rest"
      whileHover="hover"
      animate="rest"
    >
      <defs>
        <linearGradient id="pitch-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#B8F0D9" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#4FB89C" stopOpacity="0.18" />
        </linearGradient>
        <linearGradient id="pitch-paper" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#E8FBF1" />
        </linearGradient>
        <linearGradient id="pitch-fold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#B8F0D9" />
          <stop offset="100%" stopColor="#7DD9B8" />
        </linearGradient>
      </defs>

      {/* Backdrop */}
      <rect
        x="2"
        y="2"
        width="92"
        height="92"
        rx="20"
        fill="url(#pitch-bg)"
        stroke="rgba(79, 184, 156, 0.25)"
        strokeWidth="1"
      />

      {/* Page */}
      <motion.g variants={pageVariants} style={{ transformOrigin: "48px 48px" }}>
        <path
          d="M22 22 L62 22 L74 34 L74 76 Q74 78 72 78 L24 78 Q22 78 22 76 Z"
          fill="url(#pitch-paper)"
          stroke="#4FB89C"
          strokeWidth="1.2"
          strokeOpacity="0.4"
        />
        {/* Folded corner */}
        <motion.path
          variants={cornerVariants}
          d="M62 22 L74 34 L62 34 Z"
          fill="url(#pitch-fold)"
        />
        {/* Slug line / scene heading */}
        <rect x="28" y="30" width="22" height="3" rx="1" fill="#4FB89C" opacity="0.85" />
        {/* Lines */}
        <line x1="28" y1="42" x2="56" y2="42" stroke="#4FB89C" strokeWidth="1.4" opacity="0.55" strokeLinecap="round" />
        <line x1="36" y1="48" x2="68" y2="48" stroke="#4FB89C" strokeWidth="1.4" opacity="0.45" strokeLinecap="round" />
        <line x1="28" y1="54" x2="44" y2="54" stroke="#4FB89C" strokeWidth="1.4" opacity="0.55" strokeLinecap="round" />
        <line x1="36" y1="62" x2="68" y2="62" stroke="#4FB89C" strokeWidth="1.4" opacity="0.45" strokeLinecap="round" />
        <line x1="36" y1="68" x2="60" y2="68" stroke="#4FB89C" strokeWidth="1.4" opacity="0.45" strokeLinecap="round" />
      </motion.g>
    </motion.svg>
  );
}
