import { formatDate } from "@/lib/format";
import type { Tournament } from "@/lib/types";

export function UpdatesPanel({ tournament }: { tournament: Tournament }) {
  if (!tournament.updates.length) {
    return <p className="text-sm text-zinc-400">No updates yet. Schedule changes and announcements are posted here.</p>;
  }

  return (
    <ol className="relative space-y-6 border-l border-white/15 pl-6">
      {tournament.updates.map((update) => (
        <li key={update.id} className="relative">
          <span className="absolute top-1.5 -left-[1.7rem] size-3 rounded-full bg-red-600 ring-4 ring-[#07080c]" aria-hidden />
          <p className="text-xs tracking-[0.16em] text-red-400 uppercase">{update.tag}</p>
          <h3 className="mt-1 font-heading text-xl text-white">{update.title}</h3>
          <time className="mt-1 block text-xs text-zinc-500" dateTime={update.date}>
            {formatDate(update.date)}
          </time>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-300">{update.body}</p>
        </li>
      ))}
    </ol>
  );
}
