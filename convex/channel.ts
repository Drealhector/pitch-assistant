/**
 * Realtime channel between the conductor and avatar pages.
 *
 * Implementation: a tiny event log. Conductor calls `publish`, avatar
 * subscribes to `latest` via `useQuery`. Convex's reactive query
 * subsystem pushes new events to the avatar in real time.
 *
 * Old events are cleaned up by `cleanup` (call from a cron in Phase 3+).
 */

import { v } from "convex/values";
import { mutation, query, internalMutation } from "./_generated/server";

const eventType = v.union(
  v.literal("speak"),
  v.literal("slide-change"),
  v.literal("panic"),
  v.literal("status"),
);

export const publish = mutation({
  args: {
    pitchSessionId: v.optional(v.string()),
    type: eventType,
    payload: v.any(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("channelEvents", args);
  },
});

/**
 * Returns the most recent event for the given session.
 * The avatar page subscribes to this via `useQuery` and reacts when the
 * event changes (compare `_id` to its locally-stored last-seen id).
 */
export const latest = query({
  args: { pitchSessionId: v.optional(v.string()) },
  handler: async (ctx, { pitchSessionId }) => {
    return await ctx.db
      .query("channelEvents")
      .withIndex("by_session_and_time", (q) =>
        pitchSessionId
          ? q.eq("pitchSessionId", pitchSessionId)
          : q.eq("pitchSessionId", undefined),
      )
      .order("desc")
      .first();
  },
});

/** Internal cleanup — wire up to a cron in Phase 5+. */
export const cleanup = internalMutation({
  args: { olderThanMs: v.number() },
  handler: async (ctx, { olderThanMs }) => {
    const cutoff = Date.now() - olderThanMs;
    const stale = await ctx.db
      .query("channelEvents")
      .filter((q) => q.lt(q.field("_creationTime"), cutoff))
      .collect();
    for (const e of stale) {
      await ctx.db.delete(e._id);
    }
    return { deleted: stale.length };
  },
});
