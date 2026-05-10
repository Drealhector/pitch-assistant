"use client";

import {
  useScroll,
  useTransform,
  useMotionValue,
  useSpring,
  type MotionValue,
} from "motion/react";
import { type RefObject } from "react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

type Layer = {
  y: MotionValue<number>;
  opacity: MotionValue<number>;
  intensity: MotionValue<number>;
};

export type StageScroll = {
  scrollYProgress: MotionValue<number>;
  /** Mic outer rotation in degrees: 0 = vertical, 90 = horizontal. */
  micRotation: MotionValue<number>;
  /** Y "jump-down" displacement on section entry (px). */
  micJumpY: MotionValue<number>;
  /** Body squish — subtle scaleY for jelly feel during transitions/landing. */
  micSquish: MotionValue<number>;
  voice: Layer;
  video: Layer;
  pitch: Layer;
};

/**
 * Timeline (5 equal sections, each 20% of scroll):
 *
 *   [0.00, 0.20]  HERO    — mic vertical, floaty, no split, no animation
 *   [0.20, 0.40]  VOICE   — entry@.20, active@.24-.36, exit@.36-.40
 *   [0.40, 0.60]  VIDEO   — entry@.40, active@.44-.56, exit@.56-.60
 *   [0.60, 0.80]  PITCH   — entry@.60, active@.64-.76, exit@.76-.80
 *   [0.80, 1.00]  CTA     — mic vertical, floaty, NO split (clean CTA)
 *
 * Per active section:
 *   • Entry (4% window): mic jumps down +20px, rotates 0→90°, layers split apart
 *   • Active (12% window): horizontal, fully split, features visible
 *   • Exit (4% window): layers come together, rotate 90→0°, jump returns to 0
 *   • Between sections: mic vertical, idle float
 *
 * Split is SYMMETRIC: head goes -X, base goes +X equally during every active
 * section. Section identity comes from per-layer opacity + features intensity.
 */
export function useStageScroll(
  containerRef: RefObject<HTMLDivElement | null>,
): StageScroll {
  const reduced = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // === MIC ROTATION ===
  // 0° at hero/CTA/between, 90° during each section's "active" window.
  // Quick rotation transition matching Telnyx feel.
  const micRotationRaw = useTransform(
    scrollYProgress,
    [
      0.00, 0.20,           // hero
      0.22, 0.38,           // voice horizontal window
      0.40, 0.42,           // back to vertical between voice→video
      0.44, 0.56,           // video horizontal window
      0.58, 0.60,           // back vertical
      0.62, 0.76,           // pitch horizontal window
      0.78, 1.00,           // CTA — vertical (and stays vertical)
    ],
    [0, 0, 90, 90, 0, 0, 90, 90, 0, 0, 90, 90, 0, 0],
  );
  const micRotation = useSpring(micRotationRaw, {
    stiffness: 220,
    damping: 22,
    mass: 0.8,
  });

  // === SHARED SPLIT PROGRESS — drives both head AND base symmetrically ===
  // 0 = closed (mic assembled), 1 = fully split (layers fanned apart)
  const splitProgressRaw = useTransform(
    scrollYProgress,
    [
      0.20, 0.24,           // voice opens
      0.36, 0.40,           // voice closes
      0.40, 0.44,           // video opens
      0.56, 0.60,           // video closes
      0.60, 0.64,           // pitch opens
      0.76, 0.80,           // pitch closes
      0.80, 1.00,           // CTA — closed, stays closed
    ],
    [0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 0],
  );
  const splitProgress = useSpring(splitProgressRaw, {
    stiffness: 280,
    damping: 24,
    mass: 0.7,
  });

  // Symmetric Y offsets in mic-local coords (becomes horizontal X when rotated)
  // Symmetric split distance — kept conservative so neither layer clips on
  // narrower viewports/columns.
  const voiceY = useTransform(splitProgress, [0, 1], [0, -120]);
  const videoY = useMotionValue(0); // neck stays in middle
  const pitchY = useTransform(splitProgress, [0, 1], [0, 120]);

  // === MIC JUMP-DOWN — quick gravity-drop at section entry ===
  // Bouncy spring makes it feel alive — drops a few px and bounces back.
  const micJumpYRaw = useTransform(
    scrollYProgress,
    [
      0.18, 0.20, 0.22,   // voice entry: settle → jump down → rest
      0.38, 0.40, 0.42,   // voice exit + small bump for video entry
      0.42, 0.44,
      0.56, 0.58, 0.60,   // video exit
      0.60, 0.62,         // pitch entry
      0.76, 0.78, 0.80,   // pitch exit
    ],
    [0, 22, 0, 0, 0, 22, 0, 0, 0, 0, 22, 0, 0, 0, 0, 0],
  );
  const micJumpY = useSpring(micJumpYRaw, {
    stiffness: 380,
    damping: 14,    // low damping = bouncy
    mass: 0.7,
  });

  // === MIC SQUISH (bouncy body — subtle scaleY pulse on landing) ===
  // 1 = neutral. Pulses 0.92 (squish) → 1.05 (stretch) → 1 around each entry.
  const micSquishRaw = useTransform(
    scrollYProgress,
    [
      0.19, 0.20, 0.21, 0.22,
      0.41, 0.42, 0.43, 0.44,
      0.61, 0.62, 0.63, 0.64,
    ],
    [1, 0.92, 1.05, 1, 1, 0.92, 1.05, 1, 1, 0.92, 1.05, 1],
  );
  const micSquish = useSpring(micSquishRaw, {
    stiffness: 320,
    damping: 18,
    mass: 0.6,
  });

  // === PER-LAYER OPACITY (which layer is "active" / colorful) ===
  // Active section: full opacity. Inactive sections during split: dimmed (0.5).
  // CTA: all layers at full vertical assembled mic — nothing dimmed.
  const voiceOpacityRaw = useTransform(
    scrollYProgress,
    [0.18, 0.22, 0.38, 0.40, 0.44, 0.56, 0.58, 0.62, 0.76, 0.80, 1],
    [1, 1, 1, 1, 0.55, 0.55, 1, 0.55, 0.55, 1, 1],
  );
  const videoOpacityRaw = useTransform(
    scrollYProgress,
    [0.18, 0.22, 0.38, 0.40, 0.44, 0.56, 0.58, 0.62, 0.76, 0.80, 1],
    [1, 0.55, 0.55, 1, 1, 1, 1, 0.55, 0.55, 1, 1],
  );
  const pitchOpacityRaw = useTransform(
    scrollYProgress,
    [0.18, 0.22, 0.38, 0.40, 0.44, 0.56, 0.58, 0.62, 0.76, 0.80, 1],
    [1, 0.55, 0.55, 1, 0.55, 0.55, 1, 1, 1, 1, 1],
  );
  const voiceOpacity = useSpring(voiceOpacityRaw, {
    stiffness: 200,
    damping: 22,
    mass: 0.8,
  });
  const videoOpacity = useSpring(videoOpacityRaw, {
    stiffness: 200,
    damping: 22,
    mass: 0.8,
  });
  const pitchOpacity = useSpring(pitchOpacityRaw, {
    stiffness: 200,
    damping: 22,
    mass: 0.8,
  });

  // === LAYER FEATURES INTENSITY — drives the labels/feature panel for each section ===
  // Voice features visible only during voice active window.
  // Pitch features must REACH ZERO before CTA (0.78-0.80), and STAY at 0 through 1.0.
  const voiceIntensityRaw = useTransform(
    scrollYProgress,
    [0.22, 0.26, 0.36, 0.40, 1],
    [0, 1, 1, 0, 0],
  );
  const videoIntensityRaw = useTransform(
    scrollYProgress,
    [0.42, 0.46, 0.56, 0.60, 1],
    [0, 1, 1, 0, 0],
  );
  const pitchIntensityRaw = useTransform(
    scrollYProgress,
    [0.62, 0.66, 0.76, 0.80, 1],
    [0, 1, 1, 0, 0],
  );
  const voiceIntensity = useSpring(voiceIntensityRaw, {
    stiffness: 220,
    damping: 24,
  });
  const videoIntensity = useSpring(videoIntensityRaw, {
    stiffness: 220,
    damping: 24,
  });
  const pitchIntensity = useSpring(pitchIntensityRaw, {
    stiffness: 220,
    damping: 24,
  });

  const zero = useMotionValue(0);
  const one = useMotionValue(1);

  if (reduced) {
    return {
      scrollYProgress,
      micRotation: zero,
      micJumpY: zero,
      micSquish: one,
      voice: { y: zero, opacity: one, intensity: zero },
      video: { y: zero, opacity: one, intensity: zero },
      pitch: { y: zero, opacity: one, intensity: zero },
    };
  }

  return {
    scrollYProgress,
    micRotation,
    micJumpY,
    micSquish,
    voice: { y: voiceY, opacity: voiceOpacity, intensity: voiceIntensity },
    video: { y: videoY, opacity: videoOpacity, intensity: videoIntensity },
    pitch: { y: pitchY, opacity: pitchOpacity, intensity: pitchIntensity },
  };
}
