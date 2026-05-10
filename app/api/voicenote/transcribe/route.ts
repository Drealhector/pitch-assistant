import { NextRequest } from "next/server";
import OpenAI from "openai";

let _openai: OpenAI | null = null;
function getOpenAI(): OpenAI | null {
  if (_openai) return _openai;
  if (!process.env.OPENAI_API_KEY) return null;
  _openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  return _openai;
}

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const file = formData.get("audio");

  if (!(file instanceof Blob)) {
    return Response.json({ error: "Missing audio blob" }, { status: 400 });
  }

  const client = getOpenAI();
  if (!client) {
    // Demo fallback — return a canned transcript so the flow continues.
    return Response.json({
      transcript:
        "[Demo mode — Whisper not configured. Imagine the user described their company here.]",
      demo: true,
    });
  }

  try {
    const audioFile = new File([file], "voicenote.webm", {
      type: file.type || "audio/webm",
    });
    const result = await client.audio.transcriptions.create({
      file: audioFile,
      model: "whisper-1",
    });
    return Response.json({ transcript: result.text });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return Response.json({ error: message }, { status: 500 });
  }
}
