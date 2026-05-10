"use client";

import { motion, type Variants } from "motion/react";

const headVariants: Variants = {
  rest: { scale: 1 },
  hover: {
    scale: 1.07,
    transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] },
  },
};

const waveVariants: Variants = {
  rest: { x: 0, opacity: 1 },
  hover: (i: number) => ({
    x: 4 + i * 2,
    opacity: 0,
    transition: {
      duration: 0.7,
      ease: [0.16, 1, 0.3, 1],
      delay: i * 0.08,
      repeat: Infinity,
      repeatDelay: 0.4,
    },
  }),
};

export function VoiceIcon({ size = 96 }: { size?: number }) {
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
        <linearGradient id="voice-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFD2B0" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#FF9166" stopOpacity="0.18" />
        </linearGradient>
        <linearGradient id="voice-mic" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFD2B0" />
          <stop offset="100%" stopColor="#FF9166" />
        </linearGradient>
        <radialGradient id="voice-mic-shine" cx="0.35" cy="0.3" r="0.6">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Backdrop */}
      <rect
        x="2"
        y="2"
        width="92"
        height="92"
        rx="20"
        fill="url(#voice-bg)"
        stroke="rgba(255, 145, 102, 0.25)"
        strokeWidth="1"
      />

      {/* Stand */}
      <rect x="42" y="64" width="12" height="3" rx="1.5" fill="#FF9166" opacity="0.9" />
      <path
        d="M40 58 Q40 64 48 64 Q56 64 56 58"
        stroke="#FF9166"
        strokeWidth="2.4"
        fill="none"
        strokeLinecap="round"
        opacity="0.85"
      />

      {/* Mic head */}
      <motion.g variants={headVariants} style={{ transformOrigin: "48px 42px" }}>
        <rect x="38" y="26" width="20" height="32" rx="10" fill="url(#voice-mic)" />
        <rect x="38" y="26" width="20" height="32" rx="10" fill="url(#voice-mic-shine)" />
        {/* grille lines */}
        <line x1="42" y1="34" x2="54" y2="34" stroke="#FFFFFF" strokeWidth="1" opacity="0.4" strokeLinecap="round" />
        <line x1="42" y1="40" x2="54" y2="40" stroke="#FFFFFF" strokeWidth="1" opacity="0.4" strokeLinecap="round" />
        <line x1="42" y1="46" x2="54" y2="46" stroke="#FFFFFF" strokeWidth="1" opacity="0.4" strokeLinecap="round" />
      </motion.g>

      {/* Sound waves */}
      <g stroke="#FF9166" strokeWidth="2.2" fill="none" strokeLinecap="round">
        <motion.path
          custom={0}
          variants={waveVariants}
          d="M64 36 Q68 42 64 48"
        />
        <motion.path
          custom={1}
          variants={waveVariants}
          d="M70 32 Q76 42 70 52"
          opacity="0.75"
        />
        <motion.path
          custom={2}
          variants={waveVariants}
          d="M76 28 Q84 42 76 56"
          opacity="0.5"
        />
      </g>
    </motion.svg>
  );
}
