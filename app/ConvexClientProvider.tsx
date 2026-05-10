"use client";

import { ReactNode, useMemo } from "react";
import { ConvexProvider, ConvexReactClient } from "convex/react";

/**
 * ConvexClientProvider wraps the app in a single ConvexReactClient — but only
 * when NEXT_PUBLIC_CONVEX_URL is set. Without it we render children directly,
 * because the LocalStore handles persistence today and a missing Convex URL
 * would otherwise crash the client at boot.
 *
 * To enable Convex: run `npx convex dev` and copy the URL into .env.local.
 */
export function ConvexClientProvider({ children }: { children: ReactNode }) {
  const url = process.env.NEXT_PUBLIC_CONVEX_URL;

  const client = useMemo(() => {
    if (!url) return null;
    try {
      return new ConvexReactClient(url);
    } catch {
      return null;
    }
  }, [url]);

  if (!client) return <>{children}</>;
  return <ConvexProvider client={client}>{children}</ConvexProvider>;
}
