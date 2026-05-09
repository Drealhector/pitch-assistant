/**
 * Whisper STT wrapper — transcribes audience questions captured via mic.
 *
 * Skeleton. Wire up in Phase 4 once `OPENAI_API_KEY` is set.
 *
 * Could swap for Groq Whisper later (cheaper, faster, same model).
 */

import OpenAI from "openai";

let _client: OpenAI | null = null;

function getClient(): OpenAI {
  if (_client) return _client;
  if (!process.env.OPENAI_API_KEY) {
    throw new Error(
      "[whisper] Missing OPENAI_API_KEY. Set it in .env.local — see .env.example.",
    );
  }
  _client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  return _client;
}

/**
 * Transcribe an audio blob (typically WebM/Opus from the browser MediaRecorder).
 *
 * TODO Phase 4: real impl with `client.audio.transcriptions.create`.
 */
export async function transcribe(
  _audio: File | Blob,
  _opts: { language?: string } = {},
): Promise<string> {
  const _client = getClient();
  void _client;
  throw new Error("[whisper.transcribe] Not yet wired. Implement in Phase 4.");
}
