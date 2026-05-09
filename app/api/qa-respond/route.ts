/**
 * POST /api/qa-respond
 *
 * Body: { pitchId: string, audienceQuestion: string, recentTranscript?: string }
 * Response: { text: string, confidence: "high" | "medium" | "low" }
 *
 * If confidence is "low", the conductor surfaces a "I'll let my co-founder
 * take this one" fallback instead of having the avatar speak the answer.
 *
 * TODO Phase 4: implement against `lib/claude.answerQA`.
 */

import { NextResponse } from "next/server";
import { fetchQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import { answerQA } from "@/lib/claude";

export const runtime = "nodejs";

type Body = {
  pitchId: string;
  audienceQuestion: string;
  recentTranscript?: string;
};

export async function POST(req: Request) {
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body.pitchId || !body.audienceQuestion?.trim()) {
    return NextResponse.json(
      { error: "pitchId and audienceQuestion are required" },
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

    const result = await answerQA({
      pitchSystemPrompt: pitch.systemPrompt,
      faqJson: JSON.stringify(pitch.faq),
      audienceQuestion: body.audienceQuestion,
      recentTranscript: body.recentTranscript,
    });

    return NextResponse.json(result);
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Unknown error" },
      { status: 500 },
    );
  }
}
