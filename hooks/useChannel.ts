/**
 * Realtime channel hook — bridges the conductor page and avatar page.
 *
 * Conductor publishes events ("speak", "slide-change", "panic").
 * Avatar subscribes and reacts (calls Tavus, swaps slide, etc).
 *
 * Skeleton — wires up Supabase realtime in Phase 3 once Supabase env vars are set.
 */

"use client";

import { useEffect, useRef, useState } from "react";
import {
  PITCH_CHANNEL,
  getBrowserClient,
  type ChannelEvent,
} from "@/lib/supabase";

export type ChannelStatus = "idle" | "connecting" | "ready" | "error";

export type UseChannelResult = {
  status: ChannelStatus;
  /** Publish an event to the other window (conductor → avatar or vice versa). */
  publish: (event: ChannelEvent) => Promise<void>;
};

/**
 * Subscribe to the pitch realtime channel. The handler fires on every
 * incoming event. Use the returned `publish` to send events out.
 *
 * TODO Phase 3: implement against Supabase realtime channels.
 *   - createBrowserClient().channel(PITCH_CHANNEL)
 *   - .on("broadcast", { event: "*" }, payload => handler(payload.payload))
 *   - .subscribe(status => setStatus(...))
 */
export function useChannel(
  onEvent: (event: ChannelEvent) => void,
): UseChannelResult {
  // Skeleton: fixed "ready" state. Phase 3 replaces this hook body with a
  // real Supabase realtime subscription whose status is driven by the
  // .subscribe() callback (no setState-in-effect issue at that point).
  const [status] = useState<ChannelStatus>("ready");
  const handlerRef = useRef(onEvent);

  // Keep latest handler in a ref via effect (React 19 lint disallows ref writes during render).
  useEffect(() => {
    handlerRef.current = onEvent;
  }, [onEvent]);

  // Reference these so eslint doesn't drop the imports during the skeleton phase.
  void getBrowserClient;
  void PITCH_CHANNEL;

  const publish = async (_event: ChannelEvent): Promise<void> => {
    // TODO Phase 3:
    // const supabase = getBrowserClient();
    // const channel = supabase.channel(PITCH_CHANNEL);
    // await channel.send({ type: "broadcast", event: "pitch-event", payload: event });
    void _event;
  };

  return { status, publish };
}
