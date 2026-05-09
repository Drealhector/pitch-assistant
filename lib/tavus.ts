/**
 * Tavus CVI wrapper — real-time talking-head avatar.
 *
 * Skeleton. Wire up in Phase 1 once a Tavus replica is trained
 * and `TAVUS_API_KEY` + `TAVUS_REPLICA_ID` are set in `.env.local`.
 *
 * Docs: https://docs.tavus.io
 */

const TAVUS_BASE_URL = "https://tavusapi.com/v2";

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `[tavus] Missing env var ${name}. Set it in .env.local — see .env.example.`,
    );
  }
  return value;
}

export type SayTextResult = {
  /** Conversation/stream identifier returned by Tavus. */
  conversationId: string;
  /** Live stream URL or video URL the avatar page subscribes to. */
  streamUrl: string;
};

/**
 * Send text to the avatar to speak. Returns a stream URL the
 * avatar page consumes via the Tavus iframe / SDK.
 *
 * TODO Phase 1: replace stub with real Tavus API call.
 */
export async function sayText(
  text: string,
  opts: { replicaId?: string } = {},
): Promise<SayTextResult> {
  const apiKey = requireEnv("TAVUS_API_KEY");
  const replicaId = opts.replicaId ?? requireEnv("TAVUS_REPLICA_ID");

  // Phase 1: real call shape (placeholder — verify against Tavus docs)
  // const res = await fetch(`${TAVUS_BASE_URL}/conversations`, {
  //   method: "POST",
  //   headers: { "x-api-key": apiKey, "Content-Type": "application/json" },
  //   body: JSON.stringify({ replica_id: replicaId, conversation_text: text }),
  // });
  // if (!res.ok) throw new Error(`Tavus error ${res.status}`);
  // const data = await res.json();
  // return { conversationId: data.conversation_id, streamUrl: data.conversation_url };

  void apiKey;
  void replicaId;
  void TAVUS_BASE_URL;
  throw new Error(
    "[tavus.sayText] Not yet wired. Implement in Phase 1 against Tavus CVI docs.",
  );
}

/**
 * Look up replica details (name, status, training progress).
 * Useful for the dashboard health check.
 */
export async function getReplicaInfo(
  replicaId?: string,
): Promise<{ id: string; status: string; name?: string }> {
  const apiKey = requireEnv("TAVUS_API_KEY");
  const id = replicaId ?? requireEnv("TAVUS_REPLICA_ID");

  void apiKey;
  void id;
  throw new Error(
    "[tavus.getReplicaInfo] Not yet wired. Implement in Phase 1.",
  );
}
