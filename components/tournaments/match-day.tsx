import type { DeskMatch } from "@/lib/match-day";

export function MatchDay({ matches }: { matches: DeskMatch[] }) {
  if (matches.length === 0) return null;
  return (
    <section className="mb-7 rounded-2xl border border-white/10 bg-[#12141c] p-5">
      <p className="text-xs tracking-[0.16em] text-red-400 uppercase">Match day</p>
      <h2 className="mt-1 font-heading text-2xl text-white">Live lobbies</h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {matches.map((match) => (
          <li key={`${match.label}-${match.roomId}`} className="rounded-xl bg-black/30 p-3 ring-1 ring-white/10">
            <p className="font-medium text-white">{match.label}</p>
            <p className="mt-1 text-sm text-zinc-400">{match.when || "Time to be announced"}</p>
            <p className="mt-2 font-mono text-sm text-red-200">{match.roomId ? `Room ${match.roomId}` : "Room not posted"}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
