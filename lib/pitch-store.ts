/**
 * Pitch store — types and CRUD for pitches, segments, FAQ, and slides.
 *
 * Backed by Supabase. Wire up in Phase 2.
 */

export type Pitch = {
  id: string;
  name: string;
  /** System prompt the avatar uses for this pitch (the "Becca pitch context"). */
  systemPrompt: string;
  segments: PitchSegment[];
  faq: FAQEntry[];
  slides: Slide[];
  createdAt: string;
  updatedAt: string;
};

export type PitchSegment = {
  id: string;
  pitchId: string;
  /** Display label, e.g. "Hook", "Market Size", "Ask". */
  label: string;
  /** Order index within the pitch. */
  position: number;
  /** Words/phrases that, if spoken, should auto-advance to this segment. */
  cueKeywords: string[];
  /** The script the avatar speaks for this segment (Tavus lip-sync degrades over ~30s — keep it short). */
  script: string;
};

export type FAQEntry = {
  id: string;
  pitchId: string;
  question: string;
  answer: string;
  /** Optional confidence floor — if Claude's confidence drops below this, defer to human. */
  minConfidence?: "high" | "medium" | "low";
};

export type Slide = {
  id: string;
  pitchId: string;
  label: string;
  /** Words/phrases that auto-trigger this slide on the projector. */
  cueKeywords: string[];
  imageUrl: string;
};

/* ------------------------------------------------------------------ */
/* CRUD interface — implementations TODO Phase 2.                      */
/* ------------------------------------------------------------------ */

export async function listPitches(): Promise<Pitch[]> {
  throw new Error("[pitch-store.listPitches] Not yet wired. Phase 2.");
}

export async function getPitch(_id: string): Promise<Pitch | null> {
  throw new Error("[pitch-store.getPitch] Not yet wired. Phase 2.");
}

export async function createPitch(
  _input: Pick<Pitch, "name" | "systemPrompt">,
): Promise<Pitch> {
  throw new Error("[pitch-store.createPitch] Not yet wired. Phase 2.");
}

export async function updatePitch(
  _id: string,
  _patch: Partial<Pick<Pitch, "name" | "systemPrompt">>,
): Promise<Pitch> {
  throw new Error("[pitch-store.updatePitch] Not yet wired. Phase 2.");
}

export async function upsertSegment(
  _segment: Omit<PitchSegment, "id"> & { id?: string },
): Promise<PitchSegment> {
  throw new Error("[pitch-store.upsertSegment] Not yet wired. Phase 2.");
}

export async function upsertFAQ(
  _entry: Omit<FAQEntry, "id"> & { id?: string },
): Promise<FAQEntry> {
  throw new Error("[pitch-store.upsertFAQ] Not yet wired. Phase 2.");
}

export async function upsertSlide(
  _slide: Omit<Slide, "id"> & { id?: string },
): Promise<Slide> {
  throw new Error("[pitch-store.upsertSlide] Not yet wired. Phase 2.");
}
