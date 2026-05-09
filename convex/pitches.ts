/**
 * Pitch CRUD — list, get, create, update, plus segment / FAQ / slide upserts.
 *
 * Wire up further in Phase 2. Skeleton implementations are real (they
 * read/write the Convex tables) so the moment `npx convex dev` is
 * pointed at a deployment, the editor pages start working.
 */

import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import type { Doc, Id } from "./_generated/dataModel";

/* ------------------------------------------------------------------ */
/* List & get                                                          */
/* ------------------------------------------------------------------ */

export const list = query({
  args: {},
  handler: async (ctx): Promise<Doc<"pitches">[]> => {
    return await ctx.db.query("pitches").collect();
  },
});

export const get = query({
  args: { id: v.id("pitches") },
  handler: async (ctx, { id }) => {
    const pitch = await ctx.db.get(id);
    if (!pitch) return null;

    const [segments, faq, slides] = await Promise.all([
      ctx.db
        .query("pitchSegments")
        .withIndex("by_pitch", (q) => q.eq("pitchId", id))
        .collect(),
      ctx.db
        .query("faqEntries")
        .withIndex("by_pitch", (q) => q.eq("pitchId", id))
        .collect(),
      ctx.db
        .query("slides")
        .withIndex("by_pitch", (q) => q.eq("pitchId", id))
        .collect(),
    ]);

    return {
      ...pitch,
      segments: segments.sort((a, b) => a.position - b.position),
      faq,
      slides,
    };
  },
});

/* ------------------------------------------------------------------ */
/* Mutations                                                            */
/* ------------------------------------------------------------------ */

export const create = mutation({
  args: { name: v.string(), systemPrompt: v.string() },
  handler: async (ctx, { name, systemPrompt }): Promise<Id<"pitches">> => {
    return await ctx.db.insert("pitches", { name, systemPrompt });
  },
});

export const update = mutation({
  args: {
    id: v.id("pitches"),
    name: v.optional(v.string()),
    systemPrompt: v.optional(v.string()),
  },
  handler: async (ctx, { id, ...patch }) => {
    const cleaned = Object.fromEntries(
      Object.entries(patch).filter(([, v]) => v !== undefined),
    );
    if (Object.keys(cleaned).length === 0) return;
    await ctx.db.patch(id, cleaned);
  },
});

export const remove = mutation({
  args: { id: v.id("pitches") },
  handler: async (ctx, { id }) => {
    // Cascade delete child rows.
    const [segments, faq, slides] = await Promise.all([
      ctx.db.query("pitchSegments").withIndex("by_pitch", (q) => q.eq("pitchId", id)).collect(),
      ctx.db.query("faqEntries").withIndex("by_pitch", (q) => q.eq("pitchId", id)).collect(),
      ctx.db.query("slides").withIndex("by_pitch", (q) => q.eq("pitchId", id)).collect(),
    ]);
    await Promise.all([
      ...segments.map((s) => ctx.db.delete(s._id)),
      ...faq.map((f) => ctx.db.delete(f._id)),
      ...slides.map((s) => ctx.db.delete(s._id)),
    ]);
    await ctx.db.delete(id);
  },
});

/* ------------------------------------------------------------------ */
/* Segment / FAQ / Slide upserts                                        */
/* ------------------------------------------------------------------ */

export const upsertSegment = mutation({
  args: {
    id: v.optional(v.id("pitchSegments")),
    pitchId: v.id("pitches"),
    label: v.string(),
    position: v.number(),
    cueKeywords: v.array(v.string()),
    script: v.string(),
  },
  handler: async (ctx, { id, ...fields }) => {
    if (id) {
      await ctx.db.patch(id, fields);
      return id;
    }
    return await ctx.db.insert("pitchSegments", fields);
  },
});

export const upsertFAQ = mutation({
  args: {
    id: v.optional(v.id("faqEntries")),
    pitchId: v.id("pitches"),
    question: v.string(),
    answer: v.string(),
    minConfidence: v.optional(
      v.union(v.literal("high"), v.literal("medium"), v.literal("low")),
    ),
  },
  handler: async (ctx, { id, ...fields }) => {
    if (id) {
      await ctx.db.patch(id, fields);
      return id;
    }
    return await ctx.db.insert("faqEntries", fields);
  },
});

export const upsertSlide = mutation({
  args: {
    id: v.optional(v.id("slides")),
    pitchId: v.id("pitches"),
    label: v.string(),
    cueKeywords: v.array(v.string()),
    imageUrl: v.string(),
  },
  handler: async (ctx, { id, ...fields }) => {
    if (id) {
      await ctx.db.patch(id, fields);
      return id;
    }
    return await ctx.db.insert("slides", fields);
  },
});
