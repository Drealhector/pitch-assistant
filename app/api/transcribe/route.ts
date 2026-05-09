/**
 * POST /api/transcribe
 *
 * Multipart form: file=<audio blob>
 * Response: { text: string }
 *
 * Used by the conductor's Q&A mode to transcribe audience questions.
 *
 * TODO Phase 4: implement against `lib/whisper.transcribe`.
 */

import { NextResponse } from "next/server";
import { transcribe } from "@/lib/whisper";

export const runtime = "nodejs";
// Audio uploads can be larger than the default body limit.
export const maxDuration = 60;

export async function POST(req: Request) {
  const contentType = req.headers.get("content-type") || "";
  if (!contentType.includes("multipart/form-data")) {
    return NextResponse.json(
      { error: "Expected multipart/form-data with a `file` field" },
      { status: 400 },
    );
  }

  let file: File | null = null;
  try {
    const form = await req.formData();
    const candidate = form.get("file");
    if (candidate instanceof File) file = candidate;
  } catch {
    return NextResponse.json({ error: "Could not read form data" }, { status: 400 });
  }

  if (!file) {
    return NextResponse.json({ error: "Missing `file`" }, { status: 400 });
  }

  try {
    const text = await transcribe(file);
    return NextResponse.json({ text });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Unknown error" },
      { status: 500 },
    );
  }
}
