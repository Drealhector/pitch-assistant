"use client";

import { AppShell } from "@/components/shell/AppShell";
import { BackdropScene } from "@/components/shell/BackdropScene";
import { ScrollLanding } from "@/components/landing/ScrollLanding";

export default function Home() {
  return (
    <>
      <BackdropScene intensity="muted" />
      <AppShell>
        <ScrollLanding />
      </AppShell>
    </>
  );
}
