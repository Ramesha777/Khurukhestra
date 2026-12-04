import type { BracketRound } from "@/lib/types";
import { cn } from "@/lib/utils";

function Slot({
  name,
  score,
  winner,
}: {
  name: string;
  score?: string;
  winner: boolean;
}) {
  const pending = name === "TBD";
  return (
    <div className={cn("flex items-center justify-between gap-3 px-3 py-2", winner && "bg-red-600/10")}>
      <span className={cn("truncate text-sm", pending ? "text-zinc-500" : "text-zinc-100", winner && "font-medium text-red-100")}>
        {name}
      </span>
      <span className="font-mono text-xs text-zinc-300 tabular-nums">{score ?? "–"}</span>
    </div>
  );
}

export function BracketView({ rounds }: { rounds: BracketRound[] }) {
  const height = Math.max(280, (rounds[0]?.matches.length ?? 1) * 96);

  return (
    <div className="overflow-x-auto pb-2">
      <div className="flex min-w-max gap-4" style={{ minHeight: height }}>
        {rounds.map((round) => (
          <section key={round.name} className="flex w-60 flex-col" aria-label={round.name}>
            <h3 className="mb-3 text-xs font-medium tracking-[0.16em] text-red-400 uppercase">{round.name}</h3>
            <div className="flex flex-1 flex-col justify-around gap-3">
              {round.matches.map((match) => {
                const live = Boolean(match.scoreA && match.scoreB && !match.winner);
                return (
                  <article key={match.id} className="overflow-hidden rounded-xl bg-white/[0.03] ring-1 ring-white/10">
                    <div className="flex items-center justify-between border-b border-white/10 px-3 py-1.5 text-[11px] text-zinc-400">
                      <span>{match.id.split("-").slice(-2).join(" ").toUpperCase()}</span>
                      {live ? <span className="text-amber-200">Live</span> : null}
                      {match.winner ? <span className="text-red-400">Final</span> : null}
                    </div>
                    <Slot name={match.teamA} score={match.scoreA} winner={match.winner === match.teamA} />
                    <div className="h-px bg-white/10" />
                    <Slot name={match.teamB} score={match.scoreB} winner={match.winner === match.teamB} />
                  </article>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
