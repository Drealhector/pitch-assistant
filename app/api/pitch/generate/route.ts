import { NextRequest } from "next/server";
import { getAnthropic, MODELS } from "@/lib/anthropic";
import { PITCH_GENERATE_SYSTEM } from "@/lib/prompts/pitchGenerate";

type Body = {
  history: Array<{ role: "user" | "assistant"; content: string }>;
  materials: Array<{ name: string; kind: string; content?: string }>;
};

export async function POST(req: NextRequest) {
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return new Response("Invalid JSON", { status: 400 });
  }

  const client = getAnthropic();
  if (!client) {
    return demoStream();
  }

  const transcriptBlock = `\n\n# Conversation transcript\n${body.history
    .map((m) => `**${m.role}**: ${m.content}`)
    .join("\n\n")}`;

  const materialsBlock = body.materials.length
    ? `\n\n# Attached materials\n${body.materials
        .map(
          (m) =>
            `- [${m.kind}] ${m.name}${m.content ? `\n  ${m.content.slice(0, 1500)}` : ""}`,
        )
        .join("\n")}`
    : "";

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const encoder = new TextEncoder();
      const send = (event: string, data: unknown) =>
        controller.enqueue(
          encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`),
        );

      try {
        const response = client.messages.stream({
          model: MODELS.generate,
          max_tokens: 2000,
          system: [
            {
              type: "text",
              text: PITCH_GENERATE_SYSTEM,
              cache_control: { type: "ephemeral" },
            },
          ],
          messages: [
            {
              role: "user",
              content:
                "Write the pitch now, using the transcript and materials below." +
                transcriptBlock +
                materialsBlock,
            },
          ],
        });

        for await (const event of response) {
          if (
            event.type === "content_block_delta" &&
            event.delta.type === "text_delta"
          ) {
            send("delta", { text: event.delta.text });
          }
        }
        send("done", {});
        controller.close();
      } catch (err) {
        const message = err instanceof Error ? err.message : "Unknown error";
        send("error", { message });
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}

const DEMO_PITCH = `## Hook
Most pitches die in the first sixty seconds. We built a co-presenter that makes those sixty seconds feel inevitable.

## Problem
A founder on stage carries the entire cognitive load alone — script, slides, audience read, Q&A, and recovery from any stumble. One missed beat costs the round. Existing fixes — pitch coaches, hiring a co-presenter, more rehearsal — are slow, expensive, or hit a ceiling that rehearsal can't break through.

## Solution
A live AI pitch assistant that pitches alongside you. A real video clone of you, lip-synced in real time, jumps in with statistics, technical depth, jokes, or the next slide trigger — and yields the floor back gracefully when you take over. Audiences feel like two people are pitching them, not one person and a chatbot.

## Why now
Real-time avatars crossed the believability threshold in 2025. Voice cloning is commodity-priced. Round-trip latency is now under two seconds — fast enough to feel alive on stage, not stitched-together video.

## Market & traction
We've run end-to-end rehearsals at sub-2-second response time and zero failed segments. First users are founders pitching for funding and sales executives running enterprise demos — the room is high-stakes, willing to pay $200–500 per pitch or $299/month.

## Ask
We're raising a small angel round to ship v1 with our first ten paying pitchers. Specifically: $200k for three months of runway, a Tavus enterprise tier, and one full-stack contractor. We want investors who've stood on a stage and felt their throat go dry.

## Close
The best pitches make the room lean forward. Now imagine a co-presenter that never freezes, never forgets a number, and always lets you close.`;

function demoStream() {
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const encoder = new TextEncoder();
      const send = (event: string, data: unknown) =>
        controller.enqueue(
          encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`),
        );

      let i = 0;
      const text = DEMO_PITCH;
      while (i < text.length) {
        const chunk = text.slice(
          i,
          Math.min(text.length, i + (3 + Math.floor(Math.random() * 6))),
        );
        send("delta", { text: chunk });
        i += chunk.length;
        await new Promise((r) => setTimeout(r, 14 + Math.random() * 16));
      }
      send("done", {});
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Demo-Mode": "1",
    },
  });
}
