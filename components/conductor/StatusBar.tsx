"use client";

export type ServiceStatus = "ok" | "warn" | "down" | "unknown";

type Service =
  | "channel"
  | "tavus"
  | "claude"
  | "mic"
  | "projector";

type Props = {
  statuses: Record<Service, ServiceStatus>;
};

const COLOR: Record<ServiceStatus, string> = {
  ok: "bg-green-500",
  warn: "bg-amber-500",
  down: "bg-red-500",
  unknown: "bg-zinc-400",
};

const LABEL: Record<Service, string> = {
  channel: "Channel",
  tavus: "Avatar",
  claude: "LLM",
  mic: "Mic",
  projector: "Projector",
};

export function StatusBar({ statuses }: Props) {
  const services: Service[] = ["channel", "tavus", "claude", "mic", "projector"];
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-md border border-zinc-200 bg-white px-3 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-900">
      {services.map((s) => (
        <div key={s} className="flex items-center gap-1.5">
          <span
            className={`inline-block h-2 w-2 rounded-full ${COLOR[statuses[s] ?? "unknown"]}`}
            aria-label={`${LABEL[s]} status: ${statuses[s] ?? "unknown"}`}
          />
          <span className="text-zinc-700 dark:text-zinc-300">{LABEL[s]}</span>
        </div>
      ))}
    </div>
  );
}
