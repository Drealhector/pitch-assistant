import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  voices: defineTable({
    name: v.string(),
    source: v.union(v.literal("cloned"), v.literal("library")),
    /** ElevenLabs voice id (set later when integrated). */
    externalId: v.optional(v.string()),
    /** Public URL of a sample preview clip. */
    previewUrl: v.optional(v.string()),
    /** Short tag describing the voice (e.g. "Warm · Mid-pitch"). */
    descriptor: v.optional(v.string()),
    ownerId: v.string(),
    createdAt: v.number(),
  }).index("by_owner", ["ownerId"]),

  videos: defineTable({
    name: v.string(),
    source: v.union(v.literal("cloned"), v.literal("template")),
    /** Tavus replica id (set later when integrated). */
    externalId: v.optional(v.string()),
    thumbnailUrl: v.optional(v.string()),
    previewUrl: v.optional(v.string()),
    descriptor: v.optional(v.string()),
    /** Linked voice — when set, this video uses that voice for lip sync. */
    voiceId: v.optional(v.id("voices")),
    ownerId: v.string(),
    createdAt: v.number(),
  }).index("by_owner", ["ownerId"]),

  pitchSessions: defineTable({
    title: v.optional(v.string()),
    status: v.union(
      v.literal("intro"),
      v.literal("gathering"),
      v.literal("generating"),
      v.literal("ready"),
    ),
    /** Counter, hard-capped at 10 by the chat handler. */
    questionsAsked: v.number(),
    /** Final long-form pitch text (markdown). */
    generatedPitch: v.optional(v.string()),
    voiceId: v.optional(v.id("voices")),
    videoId: v.optional(v.id("videos")),
    ownerId: v.string(),
    createdAt: v.number(),
  }).index("by_owner", ["ownerId"]),

  materials: defineTable({
    sessionId: v.id("pitchSessions"),
    kind: v.union(
      v.literal("file"),
      v.literal("voicenote"),
      v.literal("text"),
    ),
    storageId: v.optional(v.id("_storage")),
    name: v.string(),
    mimeType: v.optional(v.string()),
    /** Inline text content (for kind="text") or transcript (for kind="voicenote"). */
    content: v.optional(v.string()),
    createdAt: v.number(),
  }).index("by_session", ["sessionId"]),

  chatMessages: defineTable({
    sessionId: v.id("pitchSessions"),
    role: v.union(v.literal("user"), v.literal("assistant")),
    content: v.string(),
    /** When role="user" and they attached materials, list the ids. */
    materialIds: v.optional(v.array(v.id("materials"))),
    createdAt: v.number(),
  }).index("by_session", ["sessionId"]),
});
