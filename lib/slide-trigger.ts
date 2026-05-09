/**
 * Slide trigger — match spoken/written text against a slide library and
 * return the slide ID with the strongest keyword hit (or null).
 *
 * Pure logic, no API. Implemented now so it can be unit-tested without keys.
 */

import type { Slide } from "./pitch-store";

/**
 * Find the best-matching slide for a body of text, or null if no match clears
 * the threshold. Scoring is simple keyword count weighted by keyword length.
 */
export function findMatchingSlide(
  text: string,
  slides: Slide[],
  options: { minScore?: number } = {},
): Slide | null {
  const { minScore = 1 } = options;
  if (!text || slides.length === 0) return null;

  const haystack = text.toLowerCase();
  let best: { slide: Slide; score: number } | null = null;

  for (const slide of slides) {
    let score = 0;
    for (const raw of slide.cueKeywords) {
      const needle = raw.toLowerCase().trim();
      if (!needle) continue;
      // Word-boundary match where possible, fall back to substring for multi-word phrases.
      const re = needle.includes(" ")
        ? new RegExp(escapeRegExp(needle), "g")
        : new RegExp(`\\b${escapeRegExp(needle)}\\b`, "g");
      const hits = haystack.match(re)?.length ?? 0;
      if (hits === 0) continue;
      // Weight by keyword length (longer keywords are more specific).
      score += hits * Math.max(1, Math.ceil(needle.length / 4));
    }
    if (score >= minScore && (!best || score > best.score)) {
      best = { slide, score };
    }
  }

  return best?.slide ?? null;
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
