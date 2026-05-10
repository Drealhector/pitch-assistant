"use client";

import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowUpRight,
  Edit3,
  Projector,
  Trash2,
  Eye,
  FileText,
} from "lucide-react";
import { useStore } from "@/lib/store/LocalStore";

/**
 * EarlierPitches — list of saved pitch sessions with edit/project/display
 * actions per row. Shown on the pitch intro page so users can revisit prior
 * pitches without starting over.
 */
export function EarlierPitches() {
  const { sessions, removeSession } = useStore();
  const ready = sessions.filter((s) => s.status === "ready" && s.generatedPitch);

  if (ready.length === 0) return null;

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="mx-auto w-full max-w-2xl"
    >
      <div className="mb-4 flex items-baseline justify-between border-b border-[var(--color-line)] pb-3">
        <h2 className="font-[family-name:var(--font-geist-mono)] text-sm font-semibold uppercase tracking-[0.22em] text-[var(--color-text-primary)]">
          Earlier pitches
        </h2>
        <span className="font-[family-name:var(--font-geist-mono)] text-[10px] uppercase tracking-[0.22em] text-[var(--color-text-tertiary)]">
          {ready.length} saved
        </span>
      </div>

      <div className="space-y-2">
        {ready.map((s) => {
          const date = new Date(s.createdAt).toLocaleDateString(undefined, {
            month: "short",
            day: "numeric",
            year: "numeric",
          });
          const firstLine =
            s.generatedPitch?.split(/\n+/).find((line) => line.trim() && !line.startsWith("##")) ??
            "";
          const truncated = firstLine.slice(0, 80);

          return (
            <div
              key={s.id}
              className="group flex items-center gap-3 rounded border border-[var(--color-line)] bg-[var(--color-surface)] p-3 transition-colors hover:border-[var(--color-line-bright)]"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded border border-[var(--color-line-strong)] bg-[var(--color-bg)] text-[var(--color-text-tertiary)]">
                <FileText className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[var(--color-text-primary)]">
                  {s.title ?? (truncated || "Untitled pitch")}
                </p>
                <p className="mt-0.5 font-[family-name:var(--font-geist-mono)] text-[10px] uppercase tracking-[0.18em] text-[var(--color-text-tertiary)]">
                  {date} · {s.questionsAsked} questions
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1 opacity-60 transition-opacity group-hover:opacity-100">
                <ActionLink
                  href={`/pitch/display/${s.id}`}
                  icon={<Projector className="size-3.5" />}
                  label="Project"
                />
                <ActionLink
                  href={`/pitch/display/${s.id}?mode=text`}
                  icon={<Eye className="size-3.5" />}
                  label="Display"
                />
                <ActionLink
                  href={`/pitch/edit/${s.id}`}
                  icon={<Edit3 className="size-3.5" />}
                  label="Edit"
                />
                <button
                  onClick={() => {
                    if (confirm("Delete this pitch? Cannot be undone.")) {
                      removeSession(s.id);
                    }
                  }}
                  className="grid size-7 place-items-center rounded text-[var(--color-text-tertiary)] hover:bg-[var(--color-bg)] hover:text-[var(--color-accent)]"
                  aria-label="Delete pitch"
                  title="Delete"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </motion.section>
  );
}

function ActionLink({
  href,
  icon,
  label,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="grid size-7 place-items-center rounded text-[var(--color-text-tertiary)] transition-colors hover:bg-[var(--color-bg)] hover:text-[var(--color-accent)]"
      title={label}
      aria-label={label}
    >
      {icon}
      <ArrowUpRight className="absolute size-2 opacity-0" aria-hidden />
    </Link>
  );
}
