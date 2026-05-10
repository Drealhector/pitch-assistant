"use client";

import { motion, type Variants } from "motion/react";

const clapperVariants: Variants = {
  rest: { rotate: 0 },
  hover: {
    rotate: [-2, -22, 0],
    transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] },
  },
};

const baseVariants: Variants = {
  rest: { y: 0 },
  hover: {
    y: 1.5,
    transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] },
  },
};

export function VideoIcon({ size = 96 }: { size?: number }) {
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
        <linearGradient id="video-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#C7B8FF" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#7B8CFF" stopOpacity="0.18" />
        </linearGradient>
        <linearGradient id="video-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#A89CF5" />
          <stop offset="100%" stopColor="#7B8CFF" />
        </linearGradient>
        <linearGradient id="video-stick" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5A6BE8" />
          <stop offset="100%" stopColor="#7B8CFF" />
        </linearGradient>
      </defs>

      {/* Backdrop */}
      <rect
        x="2"
        y="2"
        width="92"
        height="92"
        rx="20"
        fill="url(#video-bg)"
        stroke="rgba(123, 140, 255, 0.25)"
        strokeWidth="1"
      />

      {/* Clapperboard base */}
      <motion.g variants={baseVariants}>
        <rect x="18" y="40" width="60" height="38" rx="5" fill="url(#video-body)" />
        <rect x="18" y="40" width="60" height="38" rx="5" fill="#FFFFFF" opacity="0.06" />
        <line x1="24" y1="54" x2="72" y2="54" stroke="#FFFFFF" strokeWidth="1.4" opacity="0.4" strokeLinecap="round" />
        <line x1="24" y1="62" x2="60" y2="62" stroke="#FFFFFF" strokeWidth="1.4" opacity="0.32" strokeLinecap="round" />
        <line x1="24" y1="70" x2="68" y2="70" stroke="#FFFFFF" strokeWidth="1.4" opacity="0.28" strokeLinecap="round" />
      </motion.g>

      {/* Clapper top — rotates on hinge */}
      <motion.g variants={clapperVariants} style={{ transformOrigin: "22px 38px" }}>
        <rect x="18" y="30" width="60" height="12" rx="3" fill="url(#video-stick)" />
        <polygon points="26,30 32,30 24,42 18,42 18,38" fill="#FFFFFF" opacity="0.85" />
        <polygon points="42,30 48,30 40,42 34,42" fill="#FFFFFF" opacity="0.85" />
        <polygon points="58,30 64,30 56,42 50,42" fill="#FFFFFF" opacity="0.85" />
        <polygon points="74,30 78,30 78,42 72,42 66,42" fill="#FFFFFF" opacity="0.85" />
      </motion.g>
    </motion.svg>
  );
}
