import { notFound } from "next/navigation";

/**
 * Pitch editor — full CRUD on segments, FAQ, slides.
 *
 * Note: Next 16 / 15+ — `params` is a Promise. Must `await` it.
 */
export default async function PitchEditorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  // TODO Phase 2: load real pitch via getPitch(id) and render the editor.
  if (!id) notFound();

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-6 py-12">
      <header>
        <h1 className="text-2xl font-semibold">Pitch editor</h1>
        <p className="mt-1 text-sm text-zinc-500">ID: {id}</p>
      </header>

      <section className="rounded-md border border-dashed border-zinc-300 p-6 text-sm text-zinc-500 dark:border-zinc-700">
        Editor stub. Phase 2 wires:
        <ul className="mt-2 list-disc pl-5">
          <li>Pitch name + system prompt fields</li>
          <li>Segment list with add / reorder / delete</li>
          <li>FAQ list</li>
          <li>Slide upload</li>
        </ul>
      </section>
    </main>
  );
}
