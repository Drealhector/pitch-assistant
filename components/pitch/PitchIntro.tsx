"use client";

import { motion } from "motion/react";
import {
  ArrowRight,
  FileText,
  Mic,
  MessagesSquare,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export function PitchIntro({
  onContinue,
  onUploadOnly,
}: {
  onContinue: () => void;
  onUploadOnly?: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="mx-auto max-w-2xl"
    >
      <div className="surface relative overflow-hidden rounded-[var(--radius-card)]">
        {/* Top label */}
        <div className="flex items-center justify-between border-b border-[var(--color-line)] px-6 py-3 sm:px-8">
          <span className="font-[family-name:var(--font-geist-mono)] text-[10px] font-semibold tracking-[0.22em] text-[var(--color-text-tertiary)] uppercase">
            <MessagesSquare className="mr-2 inline size-3" />
            03 / PITCH
          </span>
          <span className="inline-flex items-center gap-2 font-[family-name:var(--font-geist-mono)] text-[10px] font-semibold tracking-[0.22em] text-[var(--color-text-tertiary)] uppercase">
            <span className="rec-dot" style={{ width: 5, height: 5 }} />
            READY
          </span>
        </div>

        {/* Body */}
        <div className="p-8 sm:p-12">
          <motion.h1
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.05 }}
            className="font-[family-name:var(--font-geist-mono)] text-3xl font-semibold leading-[1.05] tracking-[-0.025em] sm:text-5xl"
          >
            <span className="text-[var(--color-text-primary)]">A short conversation.</span>
            <br />
            <span className="text-[var(--color-accent)]">A world-class pitch.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mt-5 text-base leading-relaxed text-[var(--color-text-secondary)]"
          >
            I'll ask up to 10 questions — fewer if you upload material that
            answers them. Then I'll write a pitch tailored to you.
          </motion.p>

          <motion.ul
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="mt-8 space-y-3"
          >
            <Bullet
              icon={<MessagesSquare className="size-4" />}
              title="At most 10 questions — promise."
              body="Ones that go deep, not basic ones already in your materials."
            />
            <Bullet
              icon={<FileText className="size-4" />}
              title="Upload anything that helps."
              body="Decks, notes, rough drafts, even a transcript. The more you share, the fewer I have to ask."
            />
            <Bullet
              icon={<Mic className="size-4" />}
              title="Voice notes work too."
              body="Hit record and ramble. I'll transcribe and read it before my next question."
            />
          </motion.ul>

          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.25 }}
            className="mt-10 flex flex-col items-start gap-3"
          >
            <div className="flex flex-wrap items-center gap-3">
              <Button onClick={onContinue} variant="primary" size="xl">
                Continue
                <ArrowRight className="size-5" />
              </Button>
              {onUploadOnly ? (
                <Button onClick={onUploadOnly} variant="outline" size="xl">
                  <Upload className="size-4" /> Upload finished pitch
                </Button>
              ) : null}
            </div>
            <p className="font-[family-name:var(--font-geist-mono)] text-[10px] uppercase tracking-[0.22em] text-[var(--color-text-tertiary)]">
              Pause and resume any time · or drop a finished pitch and skip the chat
            </p>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}

function Bullet({
  icon,
  title,
  body,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
}) {
  return (
    <li className="flex items-start gap-4 border border-[var(--color-line)] bg-[var(--color-bg)] p-4">
      <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded border border-[var(--color-line-strong)] bg-[var(--color-surface)] text-[var(--color-text-primary)]">
        {icon}
      </span>
      <div>
        <p className="text-[15px] font-semibold text-[var(--color-text-primary)]">{title}</p>
        <p className="mt-1 text-sm leading-relaxed text-[var(--color-text-secondary)]">
          {body}
        </p>
      </div>
    </li>
  );
}
