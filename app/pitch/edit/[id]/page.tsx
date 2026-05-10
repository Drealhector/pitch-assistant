"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Projector, Save, Check } from "lucide-react";
import { AppShell } from "@/components/shell/AppShell";
import { BackdropScene } from "@/components/shell/BackdropScene";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useSession, useStore } from "@/lib/store/LocalStore";

export default function PitchEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const session = useSession(id);
  const { setSessionPitch } = useStore();
  const [text, setText] = useState("");
  const [savedAt, setSavedAt] = useState<number | null>(null);

  useEffect(() => {
    if (session?.generatedPitch) setText(session.generatedPitch);
  }, [session?.generatedPitch]);

  function save() {
    setSessionPitch(id, text);
    setSavedAt(Date.now());
  }

  if (!session) {
    return (
      <>
        <BackdropScene intensity="muted" />
        <AppShell>
          <div className="mx-auto max-w-3xl px-6 py-20">
            <p className="font-[family-name:var(--font-geist-mono)] text-xs uppercase tracking-[0.22em] text-[var(--color-text-tertiary)]">
              Pitch not found
            </p>
            <Button
              onClick={() => router.push("/pitch")}
              variant="outline"
              size="sm"
              className="mt-4"
            >
              <ArrowLeft className="size-3.5" /> Back to Pitch
            </Button>
          </div>
        </AppShell>
      </>
    );
  }

  return (
    <>
      <BackdropScene intensity="muted" />
      <AppShell>
        <div className="relative z-10 mx-auto w-full max-w-3xl px-6 py-10 sm:px-10">
          <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-2 font-[family-name:var(--font-geist-mono)] text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--color-text-tertiary)]">
                <span
                  className="rec-dot"
                  style={{ width: 5, height: 5 }}
                />
                Editing pitch
              </span>
              <h1 className="mt-2 font-[family-name:var(--font-geist-mono)] text-3xl font-semibold tracking-[-0.025em] text-[var(--color-text-primary)]">
                {session.title ?? "Untitled pitch"}
              </h1>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button onClick={save} variant="outline" size="sm">
                {savedAt && Date.now() - savedAt < 1500 ? (
                  <>
                    <Check className="size-3.5" /> Saved
                  </>
                ) : (
                  <>
                    <Save className="size-3.5" /> Save
                  </>
                )}
              </Button>
              <Button asChild variant="primary" size="sm" ripple={false}>
                <Link href={`/pitch/display/${id}`}>
                  <Projector className="size-3.5" /> Project
                </Link>
              </Button>
            </div>
          </header>

          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Write your pitch here. Use ## to start sections."
            className="min-h-[60vh] font-[family-name:var(--font-geist-mono)] text-[14px] leading-relaxed"
          />
          <p className="mt-3 font-[family-name:var(--font-geist-mono)] text-[10px] uppercase tracking-[0.22em] text-[var(--color-text-tertiary)]">
            Sections start with ## · {text.length.toLocaleString()} characters
          </p>
        </div>
      </AppShell>
    </>
  );
}
