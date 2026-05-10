import Anthropic from "@anthropic-ai/sdk";

let _client: Anthropic | null = null;

export const MODELS = {
  /** Fast streaming chat for the question-gathering phase. */
  chat: "claude-sonnet-4-6" as const,
  /** Higher-quality long-form generation for the final pitch. */
  generate: "claude-opus-4-7" as const,
};

export function getAnthropic(): Anthropic | null {
  if (_client) return _client;
  if (!process.env.ANTHROPIC_API_KEY) return null;
  _client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  return _client;
}

export function isAnthropicConfigured(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}
