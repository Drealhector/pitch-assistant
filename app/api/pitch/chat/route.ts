import { NextRequest } from "next/server";
import { getAnthropic, MODELS } from "@/lib/anthropic";
import { PITCH_CHAT_SYSTEM } from "@/lib/prompts/pitchChat";

type Body = {
  questionsAsked: number;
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

  // Demo mode — works without ANTHROPIC_API_KEY for UI development.
  if (!client) {
    return demoStream(body);
  }

  // Real Claude streaming.
  const materialsBlock = body.materials.length
    ? `\n\n# Attached materials so far\n${body.materials
        .map(
          (m) =>
            `- [${m.kind}] ${m.name}${m.content ? `\n  ${m.content.slice(0, 800)}` : ""}`,
        )
        .join("\n")}`
    : "";

  const counterLine = `\n\n[Counter: this would be question ${body.questionsAsked + 1} of 10. Hard cap is 10.]`;

  const systemBlocks = [
    {
      type: "text" as const,
      text: PITCH_CHAT_SYSTEM,
      cache_control: { type: "ephemeral" as const },
    },
    {
      type: "text" as const,
      text: materialsBlock + counterLine,
    },
  ];

  const messages = body.history.length
    ? body.history.map((m) => ({ role: m.role, content: m.content }))
    : [{ role: "user" as const, content: "(start the conversation — first turn)" }];

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const encoder = new TextEncoder();
      const send = (event: string, data: unknown) =>
        controller.enqueue(
          encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`),
        );

      try {
        const response = client.messages.stream({
          model: MODELS.chat,
          max_tokens: 800,
          system: systemBlocks,
          tools: [
            {
              name: "mark_ready_to_generate",
              description:
                "Call when you have enough information to write a strong pitch. Don't keep asking questions just to hit 10.",
              input_schema: {
                type: "object" as const,
                properties: {
                  reason: {
                    type: "string",
                    description: "One-sentence reason you're ready.",
                  },
                },
                required: ["reason"],
              },
            },
          ],
          messages,
        });

        for await (const event of response) {
          if (
            event.type === "content_block_delta" &&
            event.delta.type === "text_delta"
          ) {
            send("delta", { text: event.delta.text });
          }
          if (
            event.type === "content_block_start" &&
            event.content_block.type === "tool_use" &&
            event.content_block.name === "mark_ready_to_generate"
          ) {
            send("ready", { reason: "tool-call" });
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

function demoStream(body: Body) {
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const encoder = new TextEncoder();
      const send = (event: string, data: unknown) =>
        controller.enqueue(
          encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`),
        );

      const text = pickDemoQuestion(body);
      // simulate streaming
      let i = 0;
      const tick = () =>
        new Promise<void>((resolve) => setTimeout(resolve, 18 + Math.random() * 18));
      while (i < text.length) {
        const chunk = text.slice(i, Math.min(text.length, i + (2 + Math.floor(Math.random() * 5))));
        send("delta", { text: chunk });
        i += chunk.length;
        await tick();
      }

      // After 6 questions in demo mode, signal "ready" to give the user a path to generation.
      if (body.questionsAsked >= 6) {
        send("ready", { reason: "demo-cap" });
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

function pickDemoQuestion(body: Body): string {
  const turn = body.questionsAsked;
  const intro =
    turn === 0
      ? `Hi — I'm your pitch coach. I'll ask up to 10 quick questions and you'll get a tailored pitch. Upload anything that helps along the way: deck, notes, even a voice note describing the company. `
      : "";

  const questions = [
    "What's the wound or insight that pulled you into building this — the moment you couldn't stop thinking about it?",
    "Who is the pitch for — investor, customer, or partner — and what would a great outcome look like for you?",
    "Describe the problem the way you'd describe it to a friend who'd never heard of you. What's the visceral pain?",
    "What's the breakthrough — the thing that's only just become possible?",
    "Walk me through one moment of traction or evidence that this is working. A user, a number, a quote.",
    "What's the one thing you most want them to remember after the pitch ends?",
    "How much time do you have to deliver this pitch, and what tone fits the room?",
    "If they only walk away with one ask from you, what should it be?",
    "What's the strongest objection you expect — and how do you want to answer it without hedging?",
    "Anything important I haven't asked you yet?",
  ];

  return intro + (questions[turn] ?? questions[questions.length - 1]);
}
