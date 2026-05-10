import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

const DEFAULT_OWNER = "local";

export const list = query({
  args: { ownerId: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const ownerId = args.ownerId ?? DEFAULT_OWNER;
    return await ctx.db
      .query("pitchSessions")
      .withIndex("by_owner", (q) => q.eq("ownerId", ownerId))
      .order("desc")
      .collect();
  },
});

export const get = query({
  args: { sessionId: v.id("pitchSessions") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.sessionId);
  },
});

export const create = mutation({
  args: {
    title: v.optional(v.string()),
    voiceId: v.optional(v.id("voices")),
    videoId: v.optional(v.id("videos")),
    ownerId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("pitchSessions", {
      title: args.title,
      status: "intro",
      questionsAsked: 0,
      voiceId: args.voiceId,
      videoId: args.videoId,
      ownerId: args.ownerId ?? DEFAULT_OWNER,
      createdAt: Date.now(),
    });
  },
});

export const setStatus = mutation({
  args: {
    sessionId: v.id("pitchSessions"),
    status: v.union(
      v.literal("intro"),
      v.literal("gathering"),
      v.literal("generating"),
      v.literal("ready"),
    ),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.sessionId, { status: args.status });
  },
});

export const incrementQuestionsAsked = mutation({
  args: { sessionId: v.id("pitchSessions") },
  handler: async (ctx, args) => {
    const session = await ctx.db.get(args.sessionId);
    if (!session) throw new Error("Session not found");
    const next = Math.min(session.questionsAsked + 1, 10);
    await ctx.db.patch(args.sessionId, { questionsAsked: next });
    return next;
  },
});

export const setGeneratedPitch = mutation({
  args: {
    sessionId: v.id("pitchSessions"),
    pitch: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.sessionId, {
      generatedPitch: args.pitch,
      status: "ready",
    });
  },
});

export const remove = mutation({
  args: { sessionId: v.id("pitchSessions") },
  handler: async (ctx, args) => {
    // cascade delete materials and chat messages
    const materials = await ctx.db
      .query("materials")
      .withIndex("by_session", (q) => q.eq("sessionId", args.sessionId))
      .collect();
    for (const m of materials) await ctx.db.delete(m._id);

    const messages = await ctx.db
      .query("chatMessages")
      .withIndex("by_session", (q) => q.eq("sessionId", args.sessionId))
      .collect();
    for (const m of messages) await ctx.db.delete(m._id);

    await ctx.db.delete(args.sessionId);
  },
});
