/**
 * Supabase clients — pitch storage + realtime channel between conductor and avatar.
 *
 * Two clients:
 *   - `getServerClient()` — uses service-role key, server-only
 *   - `getBrowserClient()` — uses anon key, safe to ship to the browser
 *
 * Set up tables in Phase 2. Realtime channel wired in Phase 3.
 */

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let _serverClient: SupabaseClient | null = null;
let _browserClient: SupabaseClient | null = null;

/** Server-side client with service-role key. Never expose to the browser. */
export function getServerClient(): SupabaseClient {
  if (_serverClient) return _serverClient;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error(
      "[supabase] Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local.",
    );
  }
  _serverClient = createClient(url, key, {
    auth: { persistSession: false },
  });
  return _serverClient;
}

/** Browser-safe client with anon key. */
export function getBrowserClient(): SupabaseClient {
  if (_browserClient) return _browserClient;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error(
      "[supabase] Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    );
  }
  _browserClient = createClient(url, key);
  return _browserClient;
}

/** Channel name shared by conductor and avatar pages. */
export const PITCH_CHANNEL = "pitch-live";

/** Event types published over the realtime channel. */
export type ChannelEvent =
  | { type: "speak"; text: string }
  | { type: "slide-change"; slideId: string }
  | { type: "panic"; reason?: string }
  | { type: "status"; status: "ready" | "busy" | "error"; detail?: string };
