import Link from "next/link";

/**
 * Pitch list — index of all saved pitches. Phase 2 will wire to Supabase.
 */
export default function PitchesIndex() {
  // TODO Phase 2: const pitches = await listPitches();
  const pitches: { id: string; name: string }[] = [];

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-6 py-12">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Pitches</h1>
        <Link
          href="/pitches/new"
          className="rounded-md bg-zinc-900 px-3 py-1.5 text-sm text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100"
        >
          New pitch
        </Link>
      </header>

      {pitches.length === 0 ? (
        <div className="rounded-md border border-dashed border-zinc-300 p-6 text-sm text-zinc-500 dark:border-zinc-700">
          No pitches yet. Add one in Phase 2 (Supabase wired up).
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {pitches.map((p) => (
            <li key={p.id}>
              <Link
                href={`/pitches/${p.id}`}
                className="block rounded-md border border-zinc-200 bg-white p-3 hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900"
              >
                {p.name}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
