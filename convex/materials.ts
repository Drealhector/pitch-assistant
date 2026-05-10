import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const listForSession = query({
  args: { sessionId: v.id("pitchSessions") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("materials")
      .withIndex("by_session", (q) => q.eq("sessionId", args.sessionId))
      .order("desc")
      .collect();
  },
});

export const create = mutation({
  args: {
    sessionId: v.id("pitchSessions"),
    kind: v.union(
      v.literal("file"),
      v.literal("voicenote"),
      v.literal("text"),
    ),
    storageId: v.optional(v.id("_storage")),
    name: v.string(),
    mimeType: v.optional(v.string()),
    content: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("materials", {
      sessionId: args.sessionId,
      kind: args.kind,
      storageId: args.storageId,
      name: args.name,
      mimeType: args.mimeType,
      content: args.content,
      createdAt: Date.now(),
    });
  },
});

export const remove = mutation({
  args: { materialId: v.id("materials") },
  handler: async (ctx, args) => {
    const material = await ctx.db.get(args.materialId);
    if (material?.storageId) {
      await ctx.storage.delete(material.storageId);
    }
    await ctx.db.delete(args.materialId);
  },
});

export const generateUploadUrl = mutation({
  handler: async (ctx) => {
    return await ctx.storage.generateUploadUrl();
  },
});
