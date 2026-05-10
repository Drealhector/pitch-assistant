import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

const DEFAULT_OWNER = "local";

export const list = query({
  args: { ownerId: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const ownerId = args.ownerId ?? DEFAULT_OWNER;
    return await ctx.db
      .query("voices")
      .withIndex("by_owner", (q) => q.eq("ownerId", ownerId))
      .order("desc")
      .collect();
  },
});

export const get = query({
  args: { voiceId: v.id("voices") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.voiceId);
  },
});

export const create = mutation({
  args: {
    name: v.string(),
    source: v.union(v.literal("cloned"), v.literal("library")),
    externalId: v.optional(v.string()),
    previewUrl: v.optional(v.string()),
    descriptor: v.optional(v.string()),
    ownerId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("voices", {
      name: args.name,
      source: args.source,
      externalId: args.externalId,
      previewUrl: args.previewUrl,
      descriptor: args.descriptor,
      ownerId: args.ownerId ?? DEFAULT_OWNER,
      createdAt: Date.now(),
    });
  },
});

export const remove = mutation({
  args: { voiceId: v.id("voices") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.voiceId);
  },
});

export const seedLibraryIfEmpty = mutation({
  args: { ownerId: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const ownerId = args.ownerId ?? DEFAULT_OWNER;
    const existing = await ctx.db
      .query("voices")
      .withIndex("by_owner", (q) => q.eq("ownerId", ownerId))
      .first();
    if (existing) return { seeded: false };

    const seeds = [
      {
        name: "Aria",
        descriptor: "Warm · Mid-pitch · Conversational",
      },
      {
        name: "Atlas",
        descriptor: "Authoritative · Low · Steady",
      },
      {
        name: "Nova",
        descriptor: "Bright · High-pitch · Energetic",
      },
      {
        name: "Sable",
        descriptor: "Smooth · Mid-low · Cinematic",
      },
    ];

    for (const seed of seeds) {
      await ctx.db.insert("voices", {
        name: seed.name,
        source: "library",
        descriptor: seed.descriptor,
        ownerId,
        createdAt: Date.now(),
      });
    }
    return { seeded: true, count: seeds.length };
  },
});
