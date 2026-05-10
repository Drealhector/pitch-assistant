"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/cn";
import { ThemeToggle } from "./ThemeToggle";

export function AppShell({
  children,
  showBack = true,
  showLogo = true,
  className,
}: {
  children: React.ReactNode;
  showBack?: boolean;
  showLogo?: boolean;
  className?: string;
}) {
  const pathname = usePathname();
  const isHome = pathname === "/";

  return (
    /*
     * IMPORTANT: this wrapper does NOT create a new stacking context.
     * No `isolate`, no `position: relative` with z-index here, otherwise
     * a fixed BackdropScene at z-index <= 0 would be trapped behind it.
     * Only the children that need to layer above the backdrop carry their
     * own z-index, and the backdrop component owns its own positioning.
     */
    <div className={cn("min-h-screen", className)}>
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[var(--color-line)] bg-[var(--color-bg)]/80 px-6 py-3 backdrop-blur-md sm:px-10">
        <div className="flex items-center gap-3">
          {showBack && !isHome ? (
            <Link
              href="/"
              className="group inline-flex items-center gap-2 rounded border border-[var(--color-line-strong)] bg-[var(--color-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-line-bright)] hover:bg-[var(--color-surface-2)]"
            >
              <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" />
              <span>Home</span>
            </Link>
          ) : null}
        </div>
        <div className="flex items-center gap-3">
          {showLogo ? (
            <Link
              href="/"
              className="group flex items-center gap-2.5 transition-opacity hover:opacity-80"
            >
              {/* "REC" indicator dot — the single decorative element */}
              <span aria-hidden className="rec-dot" />
              <span className="font-[family-name:var(--font-geist-mono)] text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--color-text-primary)]">
                Pitch Assistant
              </span>
            </Link>
          ) : null}
          <ThemeToggle />
        </div>
      </header>

      <main>{children}</main>
    </div>
  );
}
