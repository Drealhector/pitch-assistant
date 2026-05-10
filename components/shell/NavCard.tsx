"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowUpRight, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { useClickRipple, RipplesLayer } from "./ClickRipple";

type NavCardProps = {
  href: string;
  title: string;
  description: string;
  icon: LucideIcon;
  /** Two-digit module number, shown as a mono label (e.g. "01"). */
  index: number;
  /** Mono category label (e.g. "VOICE"). */
  label: string;
};

export function NavCard({
  href,
  title,
  description,
  icon: Icon,
  index,
  label,
}: NavCardProps) {
  const { ripples, onPointerDown } = useClickRipple();

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.6,
        delay: index * 0.08,
        ease: [0.16, 1, 0.3, 1],
      }}
    >
      <Link
        href={href}
        onPointerDown={onPointerDown}
        className={cn(
          "group relative block overflow-hidden rounded-[var(--radius-card)]",
          "border border-[var(--color-line)] bg-[var(--color-surface)]",
          "transition-colors duration-300",
          "hover:border-[var(--color-line-bright)] hover:bg-[var(--color-surface-2)]",
        )}
      >
        {/* Top label row: index + category mono */}
        <div className="flex items-center justify-between border-b border-[var(--color-line)] px-6 py-3">
          <span className="font-[family-name:var(--font-geist-mono)] text-[10px] font-semibold tracking-[0.22em] text-[var(--color-text-tertiary)]">
            {String(index + 1).padStart(2, "0")} / {label}
          </span>
          <span className="inline-flex items-center gap-1.5 font-[family-name:var(--font-geist-mono)] text-[10px] font-semibold tracking-[0.18em] text-[var(--color-text-tertiary)] opacity-0 transition-opacity group-hover:opacity-100">
            <span className="rec-dot" style={{ width: 5, height: 5 }} />
            READY
          </span>
        </div>

        {/* Body */}
        <div className="flex flex-col gap-7 px-6 py-7 sm:px-7 sm:py-8">
          <div className="flex items-center gap-4">
            <span
              className={cn(
                "grid size-12 place-items-center rounded border border-[var(--color-line-strong)]",
                "bg-[var(--color-bg)] transition-colors group-hover:border-[var(--color-accent)]",
              )}
            >
              <Icon
                className="size-5 text-[var(--color-text-primary)] transition-colors group-hover:text-[var(--color-accent)]"
                strokeWidth={1.8}
              />
            </span>
            <h3 className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight text-[var(--color-text-primary)]">
              {title}
            </h3>
          </div>

          <p className="text-[15px] leading-relaxed text-[var(--color-text-secondary)]">
            {description}
          </p>

          {/* CTA row */}
          <div className="flex items-center justify-between border-t border-[var(--color-line)] pt-5">
            <span className="font-[family-name:var(--font-geist-mono)] text-[10px] font-semibold tracking-[0.22em] text-[var(--color-text-primary)] transition-colors group-hover:text-[var(--color-accent)]">
              OPEN →
            </span>
            <span className="grid size-7 place-items-center rounded-full border border-[var(--color-line-strong)] bg-[var(--color-bg)] text-[var(--color-text-primary)] transition-all group-hover:border-[var(--color-accent)] group-hover:text-[var(--color-accent)]">
              <ArrowUpRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>
        </div>

        <RipplesLayer ripples={ripples} />
      </Link>
    </motion.div>
  );
}
