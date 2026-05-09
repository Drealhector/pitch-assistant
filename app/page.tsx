import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-6 py-16">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Pitch Assistant</h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Live AI co-presenter. Skeleton mode — wire up API keys to bring it alive.
        </p>
      </header>

      <nav className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <NavCard
          href="/conductor"
          title="Conductor"
          description="Live control panel for the pitcher on stage."
        />
        <NavCard
          href="/avatar"
          title="Avatar"
          description="Full-screen avatar window for the projector."
        />
        <NavCard
          href="/pitches"
          title="Pitches"
          description="Edit pitch scripts, FAQ, and slides."
        />
      </nav>

      <section className="rounded-md border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200">
        <strong>Status:</strong> v1 skeleton. Most pages and API routes will
        throw &quot;not yet wired&quot; errors until you add API keys to{" "}
        <code className="rounded bg-amber-100 px-1 py-0.5 dark:bg-amber-900">
          .env.local
        </code>
        . See <code>INTERNAL.md</code> for the build phase tracker.
      </section>
    </main>
  );
}

function NavCard({
  href,
  title,
  description,
}: {
  href: string;
  title: string;
  description: string;
}) {
  return (
    <Link
      href={href}
      className="flex-1 rounded-md border border-zinc-200 bg-white p-4 transition-colors hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-600"
    >
      <div className="text-base font-semibold">{title}</div>
      <div className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        {description}
      </div>
    </Link>
  );
}
