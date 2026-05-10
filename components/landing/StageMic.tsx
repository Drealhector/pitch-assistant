"use client";

import { motion } from "motion/react";
import { type StageScroll } from "@/hooks/useStageScroll";

type Props = {
  stage: StageScroll;
  className?: string;
};

/**
 * StageMic — body geometry + scroll-tied transforms.
 *
 * Stack of transforms applied (outer → inner):
 *   1. micJumpY (translateY)  — quick gravity-drop on section entry
 *   2. micRotation            — vertical (0°) ↔ horizontal (90°) flip
 *   3. micSquish (scaleY)     — jelly squash/stretch on landing
 *   4. idle float             — continuous gentle floating bounce (vertical state)
 *
 * Each layer (head/neck/base) reads its own y/opacity from the stage scroll.
 * Split is symmetric (head-base move equally) so the explode looks balanced.
 */
export function StageMic({ stage, className }: Props) {
  // Pre-scroll idle entrance: 1.2s fade-in
  const entryVariants = {
    hidden: { opacity: 0, y: 28 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: 1.2, ease: [0.16, 1, 0.3, 1] as const },
    },
  };

  return (
    <motion.div
      initial="hidden"
      animate="show"
      variants={entryVariants}
      className={`relative ${className ?? ""}`}
    >
      {/* Layer 1 — Section-entry "jump" Y translation (springy, bouncy) */}
      <motion.div style={{ y: stage.micJumpY }} className="relative">
        {/* Layer 2 — Continuous idle float (more pronounced than before) */}
        <motion.div
          animate={{ y: [0, -10, 2, -8, 0] }}
          transition={{
            duration: 5,
            repeat: Infinity,
            ease: "easeInOut",
            times: [0, 0.3, 0.55, 0.78, 1],
          }}
          className="relative"
        >
          {/* Layer 3 — Vertical/horizontal flip rotation */}
          <motion.div
            style={{
              rotate: stage.micRotation,
              transformOrigin: "50% 50%",
            }}
            className="relative"
          >
            {/* Layer 4 — Body squish (jelly) on landing */}
            <motion.div
              style={{ scaleY: stage.micSquish }}
              className="relative"
            >
              <svg
                viewBox="-50 -100 500 860"
                xmlns="http://www.w3.org/2000/svg"
                style={{
                  width: "100%",
                  maxWidth: 460,
                  display: "block",
                  overflow: "visible",
                }}
              >
                <defs>
                  <linearGradient id="g-head" x1="0.2" y1="0" x2="0.8" y2="1">
                    <stop offset="0%" stopColor="#FFD2B0" />
                    <stop offset="100%" stopColor="#FF9166" />
                  </linearGradient>
                  <linearGradient id="g-neck" x1="0.2" y1="0" x2="0.8" y2="1">
                    <stop offset="0%" stopColor="#C7B8FF" />
                    <stop offset="100%" stopColor="#7B8CFF" />
                  </linearGradient>
                  <linearGradient id="g-base" x1="0.2" y1="0" x2="0.8" y2="1">
                    <stop offset="0%" stopColor="#B8F0D9" />
                    <stop offset="100%" stopColor="#4FB89C" />
                  </linearGradient>
                  <linearGradient id="top-shine" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
                    <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="bottom-shade" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#000000" stopOpacity="0" />
                    <stop offset="100%" stopColor="#000000" stopOpacity="0.22" />
                  </linearGradient>
                  <radialGradient id="floor-shadow" cx="0.5" cy="0.5" r="0.5">
                    <stop offset="0%" stopColor="#000" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#000" stopOpacity="0" />
                  </radialGradient>
                  <pattern
                    id="grille"
                    x="0"
                    y="0"
                    width="14"
                    height="14"
                    patternUnits="userSpaceOnUse"
                    patternTransform="rotate(-18)"
                  >
                    <circle cx="7" cy="7" r="1.4" fill="#ffffff" fillOpacity="0.22" />
                  </pattern>
                  <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="6" />
                  </filter>
                </defs>

                {/* Floor shadow */}
                <ellipse cx="200" cy="615" rx="160" ry="20" fill="url(#floor-shadow)" />

                {/* === BASE (Pitch — mint) === */}
                <motion.g style={{ y: stage.pitch.y, opacity: stage.pitch.opacity }}>
                  <ellipse cx="200" cy="565" rx="150" ry="34" fill="url(#g-base)" />
                  <path
                    d="M50,565 Q50,503 200,503 Q350,503 350,565 L350,565 Q350,599 200,599 Q50,599 50,565 Z"
                    fill="url(#g-base)"
                  />
                  <ellipse cx="200" cy="503" rx="150" ry="30" fill="url(#g-base)" />
                  <ellipse cx="200" cy="503" rx="150" ry="30" fill="url(#top-shine)" />
                  <path
                    d="M50,565 Q50,599 200,599 Q350,599 350,565 L350,565 Q350,599 200,599 Q50,599 50,565 Z"
                    fill="url(#bottom-shade)"
                    opacity="0.7"
                  />
                </motion.g>

                {/* === NECK (Video — lavender) === */}
                <motion.g style={{ y: stage.video.y, opacity: stage.video.opacity }}>
                  <ellipse cx="200" cy="485" rx="62" ry="14" fill="#5C6FE8" />
                  <path
                    d="M138,355 Q138,341 200,341 Q262,341 262,355 L262,485 Q262,499 200,499 Q138,499 138,485 Z"
                    fill="url(#g-neck)"
                  />
                  <ellipse cx="200" cy="355" rx="62" ry="14" fill="url(#g-neck)" />
                  <ellipse cx="200" cy="355" rx="62" ry="14" fill="url(#top-shine)" />
                  <rect
                    x="138"
                    y="463"
                    width="124"
                    height="22"
                    fill="url(#bottom-shade)"
                  />
                </motion.g>

                {/* === HEAD (Voice — peach) === */}
                <motion.g style={{ y: stage.voice.y, opacity: stage.voice.opacity }}>
                  <ellipse cx="200" cy="337" rx="115" ry="26" fill="#D9522F" opacity="0.5" />
                  <path
                    d="M85,235 Q85,165 200,165 Q315,165 315,235 L315,337 Q315,363 200,363 Q85,363 85,337 Z"
                    fill="url(#g-head)"
                  />
                  <ellipse cx="200" cy="235" rx="115" ry="40" fill="url(#g-head)" />
                  <path
                    d="M85,235 Q85,165 200,165 Q315,165 315,235 L315,337 Q315,363 200,363 Q85,363 85,337 Z"
                    fill="url(#grille)"
                  />
                  <ellipse cx="200" cy="235" rx="115" ry="40" fill="url(#top-shine)" />
                  <ellipse
                    cx="170"
                    cy="210"
                    rx="36"
                    ry="14"
                    fill="#ffffff"
                    opacity="0.35"
                    filter="url(#soft)"
                  />
                  <path
                    d="M85,315 Q85,355 200,363 Q315,363 315,315 L315,337 Q315,363 200,363 Q85,363 85,337 Z"
                    fill="url(#bottom-shade)"
                  />
                </motion.g>
              </svg>
            </motion.div>
          </motion.div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
