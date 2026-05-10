import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const listForSession = query({
  args: { sessionId: v.id("pitchSessions") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("chatMessages")
      .withIndex("by_session", (q) => q.eq("sessionId", args.sessionId))
      .order("asc")
      .collect();
  },
});

export const append = mutation({
  args: {
    sessionId: v.id("pitchSessions"),
    role: v.union(v.literal("user"), v.literal("assistant")),
    content: v.string(),
    materialIds: v.optional(v.array(v.id("materials"))),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("chatMessages", {
      sessionId: args.sessionId,
      role: args.role,
      content: args.content,
      materialIds: args.materialIds,
      createdAt: Date.now(),
    });
  },
});
