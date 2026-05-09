/**
 * Convex schema for Pitch Assistant.
 *
 * Run `npx convex dev` to deploy this schema to your Convex deployment.
 * That command also regenerates `convex/_generated/` with typed API
 * references that the rest of the app imports.
 */

import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

const confidence = v.union(
  v.literal("high"),
  v.literal("medium"),
  v.literal("low"),
);

export default defineSchema({
  pitches: defineTable({
    name: v.string(),
    /** System prompt the avatar uses when running this pitch. */
    systemPrompt: v.string(),
  }).index("by_name", ["name"]),

  pitchSegments: defineTable({
    pitchId: v.id("pitches"),
    label: v.string(),
    position: v.number(),
    cueKeywords: v.array(v.string()),
    script: v.string(),
  }).index("by_pitch", ["pitchId", "position"]),

  faqEntries: defineTable({
    pitchId: v.id("pitches"),
    question: v.string(),
    answer: v.string(),
    minConfidence: v.optional(confidence),
  }).index("by_pitch", ["pitchId"]),

  slides: defineTable({
    pitchId: v.id("pitches"),
    label: v.string(),
    cueKeywords: v.array(v.string()),
    imageUrl: v.string(),
  }).index("by_pitch", ["pitchId"]),

  /**
   * Realtime channel between the conductor (laptop) and avatar (projector).
   * Conductor inserts events; avatar subscribes via `useQuery(api.channel.latest)`.
   */
  channelEvents: defineTable({
    /** Optional logical session id so multiple pitches in flight don't cross-talk. */
    pitchSessionId: v.optional(v.string()),
    type: v.union(
      v.literal("speak"),
      v.literal("slide-change"),
      v.literal("panic"),
      v.literal("status"),
    ),
    /** Free-form payload — Convex stores it as JSON. Avatar narrows by `type`. */
    payload: v.any(),
  }).index("by_session_and_time", ["pitchSessionId"]),
});
