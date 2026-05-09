/**
 * POST /api/segment-cue
 *
 * Body: { pitchId: string, segmentId: string }
 * Response: { text: string }
 *
 * Generates the avatar's narration for a given pitch segment using Claude,
 * with prompt caching on the system prompt.
 *
 * TODO Phase 2: implement against `lib/claude.generateSegmentNarration`.
 */

import { NextResponse } from "next/server";
import { fetchQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import { generateSegmentNarration } from "@/lib/claude";

export const runtime = "nodejs"; // Anthropic SDK needs Node, not Edge.

type Body = {
  pitchId: string;
  segmentId: string;
};

export async function POST(req: Request) {
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body.pitchId || !body.segmentId) {
    return NextResponse.json(
      { error: "pitchId and segmentId are required" },
      { status: 400 },
    );
  }

  try {
    const pitch = await fetchQuery(api.pitches.get, {
      id: body.pitchId as never,
    });
    if (!pitch) {
      return NextResponse.json({ error: "Pitch not found" }, { status: 404 });
    }
    const segment = pitch.segments.find(
      (s: { _id: string }) =>
        (s._id as unknown as string) === body.segmentId,
    );
    if (!segment) {
      return NextResponse.json(
        { error: "Segment not found" },
        { status: 404 },
      );
    }

    const text = await generateSegmentNarration({
      pitchSystemPrompt: pitch.systemPrompt,
      segmentLabel: segment.label,
      segmentScript: segment.script,
    });

    return NextResponse.json({ text });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Unknown error" },
      { status: 500 },
    );
  }
}
