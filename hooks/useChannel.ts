/**
 * Realtime channel hook (Convex-backed).
 *
 * Bridges the conductor page and avatar page via the `channelEvents`
 * table. Conductor calls `publish`. Avatar subscribes via Convex's
 * reactive query — `useQuery(api.channel.latest, ...)` re-runs whenever a
 * new event is inserted.
 *
 * The hook tracks the last event id it has handed to the consumer, so
 * each event fires `onEvent` exactly once even though the reactive
 * query may re-deliver the same row across renders.
 */

"use client";

import { useEffect, useRef } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { ChannelEvent } from "@/lib/types";

export type ChannelStatus = "idle" | "connecting" | "ready" | "error";

export type UseChannelOptions = {
  pitchSessionId?: string;
};

export type UseChannelResult = {
  status: ChannelStatus;
  /** Publish an event to the other window (conductor → avatar or vice versa). */
  publish: (event: ChannelEvent) => Promise<void>;
};

export function useChannel(
  onEvent: (event: ChannelEvent) => void,
  { pitchSessionId }: UseChannelOptions = {},
): UseChannelResult {
  // Latest handler in a ref so the subscription effect doesn't tear down
  // every render.
  const handlerRef = useRef(onEvent);
  useEffect(() => {
    handlerRef.current = onEvent;
  }, [onEvent]);

  const latest = useQuery(api.channel.latest, { pitchSessionId });
  const publishMutation = useMutation(api.channel.publish);

  // Derive status from the query result — no state needed.
  // `useQuery` returns `undefined` while loading; non-undefined means
  // the subscription is live (the row may still be `null` if no events yet).
  const status: ChannelStatus = latest === undefined ? "connecting" : "ready";

  // Track the last event id we delivered, so reactive re-renders don't
  // double-fire `onEvent` for the same row.
  const lastDeliveredIdRef = useRef<string | null>(null);

  // Fire the handler on each new event.
  useEffect(() => {
    if (!latest) return;
    const id = latest._id as unknown as string;
    if (id === lastDeliveredIdRef.current) return;
    lastDeliveredIdRef.current = id;

    const event = {
      type: latest.type,
      ...(latest.payload ?? {}),
    } as unknown as ChannelEvent;
    handlerRef.current(event);
  }, [latest]);

  const publish = async (event: ChannelEvent): Promise<void> => {
    const { type, ...payload } = event;
    await publishMutation({ pitchSessionId, type, payload });
  };

  return { status, publish };
}
