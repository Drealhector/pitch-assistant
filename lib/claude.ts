/**
 * Claude wrapper — pitch segment narration + audience Q&A.
 *
 * Skeleton. Wire up in Phase 2 once `ANTHROPIC_API_KEY` is set.
 *
 * Models:
 *   - Sonnet 4.6 (`claude-sonnet-4-6`) — fast + cheap for scripted segments
 *   - Opus 4.7 (`claude-opus-4-7`) — accurate + thoughtful for live Q&A
 *
 * Prompt caching is critical here — the system prompt (pitch deck + FAQ)
 * is large and stable across requests. Cache it for ~90% read discount.
 */

import Anthropic from "@anthropic-ai/sdk";

let _client: Anthropic | null = null;

function getClient(): Anthropic {
  if (_client) return _client;
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error(
      "[claude] Missing ANTHROPIC_API_KEY. Set it in .env.local — see .env.example.",
    );
  }
  _client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  return _client;
}

export type SegmentNarrationInput = {
  pitchSystemPrompt: string;
  segmentLabel: string;
  segmentScript: string;
  recentTranscript?: string;
};

export type QaResponse = {
  text: string;
  /** "high" speaks the answer; "low" tells the human to take the question. */
  confidence: "high" | "medium" | "low";
};

/**
 * Generate the avatar's lines for one pitch segment.
 *
 * TODO Phase 2: implement against Anthropic SDK with prompt caching on the
 * system prompt (the segment script changes per-call, the system prompt does not).
 */
export async function generateSegmentNarration(
  _input: SegmentNarrationInput,
): Promise<string> {
  const _client = getClient();
  void _client;
  throw new Error(
    "[claude.generateSegmentNarration] Not yet wired. Implement in Phase 2.",
  );
}

/**
 * Answer an audience question, with self-rated confidence.
 * Use Opus 4.7 for higher Q&A accuracy and structured output.
 *
 * TODO Phase 4: implement with structured outputs to force confidence rating.
 */
export async function answerQA(_input: {
  pitchSystemPrompt: string;
  faqJson: string;
  audienceQuestion: string;
  recentTranscript?: string;
}): Promise<QaResponse> {
  const _client = getClient();
  void _client;
  throw new Error("[claude.answerQA] Not yet wired. Implement in Phase 4.");
}
