/**
 * Shared types used across UI, hooks, API routes, and Convex function bodies.
 *
 * Backend storage and CRUD live in `convex/`. This file holds only the
 * client-side type shapes — everything that needs to compile before
 * `npx convex dev` regenerates the Convex types.
 */

/* ------------------------------------------------------------------ */
/* Pitch domain                                                         */
/* ------------------------------------------------------------------ */

export type Pitch = {
  id: string;
  name: string;
  /** System prompt the avatar uses for this pitch. */
  systemPrompt: string;
  segments: PitchSegment[];
  faq: FAQEntry[];
  slides: Slide[];
  createdAt: number;
  updatedAt: number;
};

export type PitchSegment = {
  id: string;
  pitchId: string;
  /** Display label, e.g. "Hook", "Market Size", "Ask". */
  label: string;
  /** Order index within the pitch. */
  position: number;
  /** Words/phrases that, if spoken, should auto-advance to this segment. */
  cueKeywords: string[];
  /** The script the avatar speaks for this segment (keep <30s — Tavus lip-sync degrades after that). */
  script: string;
};

export type FAQEntry = {
  id: string;
  pitchId: string;
  question: string;
  answer: string;
  /** Optional confidence floor — if Claude's confidence drops below this, defer to human. */
  minConfidence?: "high" | "medium" | "low";
};

export type Slide = {
  id: string;
  pitchId: string;
  label: string;
  /** Words/phrases that auto-trigger this slide on the projector. */
  cueKeywords: string[];
  imageUrl: string;
};

/* ------------------------------------------------------------------ */
/* Realtime channel events (conductor ↔ avatar)                        */
/* ------------------------------------------------------------------ */

export type ChannelEvent =
  | { type: "speak"; text: string }
  | { type: "slide-change"; slideId: string }
  | { type: "panic"; reason?: string }
  | { type: "status"; status: "ready" | "busy" | "error"; detail?: string };
