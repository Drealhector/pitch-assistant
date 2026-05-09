"use client";

import { ReactNode, useMemo } from "react";
import { ConvexProvider, ConvexReactClient } from "convex/react";

/**
 * ConvexClientProvider — wraps the app in a single ConvexReactClient.
 *
 * Set `NEXT_PUBLIC_CONVEX_URL` in `.env.local`. You'll get this URL
 * after running `npx convex dev` for the first time.
 */
export function ConvexClientProvider({ children }: { children: ReactNode }) {
  const client = useMemo(() => {
    const url = process.env.NEXT_PUBLIC_CONVEX_URL;
    if (!url) {
      // Returning null here keeps the SSR render simple. Components that
      // call useQuery without a provider will throw, surfacing the
      // misconfiguration loudly during development.
      return null;
    }
    return new ConvexReactClient(url);
  }, []);

  if (!client) {
    return (
      <div className="m-6 rounded-md border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-200">
        <strong>NEXT_PUBLIC_CONVEX_URL is not set.</strong>
        <p className="mt-1">
          Run <code>npx convex dev</code> to provision a deployment, then
          paste the URL into <code>.env.local</code>. Until then,
          Convex-backed pages won&apos;t load.
        </p>
        <div className="mt-3 opacity-70">{children}</div>
      </div>
    );
  }

  return <ConvexProvider client={client}>{children}</ConvexProvider>;
}
