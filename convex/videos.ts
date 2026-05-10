import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

const DEFAULT_OWNER = "local";

export const list = query({
  args: { ownerId: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const ownerId = args.ownerId ?? DEFAULT_OWNER;
    return await ctx.db
      .query("videos")
      .withIndex("by_owner", (q) => q.eq("ownerId", ownerId))
      .order("desc")
      .collect();
  },
});

export const get = query({
  args: { videoId: v.id("videos") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.videoId);
  },
});

export const create = mutation({
  args: {
    name: v.string(),
    source: v.union(v.literal("cloned"), v.literal("template")),
    externalId: v.optional(v.string()),
    thumbnailUrl: v.optional(v.string()),
    previewUrl: v.optional(v.string()),
    descriptor: v.optional(v.string()),
    voiceId: v.optional(v.id("voices")),
    ownerId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("videos", {
      name: args.name,
      source: args.source,
      externalId: args.externalId,
      thumbnailUrl: args.thumbnailUrl,
      previewUrl: args.previewUrl,
      descriptor: args.descriptor,
      voiceId: args.voiceId,
      ownerId: args.ownerId ?? DEFAULT_OWNER,
      createdAt: Date.now(),
    });
  },
});

export const setVoice = mutation({
  args: {
    videoId: v.id("videos"),
    voiceId: v.union(v.id("voices"), v.null()),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.videoId, {
      voiceId: args.voiceId ?? undefined,
    });
  },
});

export const remove = mutation({
  args: { videoId: v.id("videos") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.videoId);
  },
});

export const seedTemplatesIfEmpty = mutation({
  args: { ownerId: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const ownerId = args.ownerId ?? DEFAULT_OWNER;
    const existing = await ctx.db
      .query("videos")
      .withIndex("by_owner", (q) => q.eq("ownerId", ownerId))
      .first();
    if (existing) return { seeded: false };

    const seeds = [
      {
        name: "Onyx",
        descriptor: "Boardroom · 30s · Professional studio",
      },
      {
        name: "Pulse",
        descriptor: "Demo day · 30s · Energetic stage",
      },
      {
        name: "Calm",
        descriptor: "Founder story · 30s · Soft warm light",
      },
      {
        name: "Lab",
        descriptor: "Technical deep-dive · 30s · Modern office",
      },
    ];

    for (const seed of seeds) {
      await ctx.db.insert("videos", {
        name: seed.name,
        source: "template",
        descriptor: seed.descriptor,
        ownerId,
        createdAt: Date.now(),
      });
    }
    return { seeded: true, count: seeds.length };
  },
});
