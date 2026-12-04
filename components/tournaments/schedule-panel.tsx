import { BracketView } from "@/components/tournaments/bracket-view";
import { formatDate } from "@/lib/format";
import type { Tournament } from "@/lib/types";

const statusCopy = {
  upcoming: "Upcoming",
  live: "Live",
  completed: "Completed",
};

export function SchedulePanel({ tournament }: { tournament: Tournament }) {
  const hasGroups = Boolean(tournament.groups?.length);
  const hasBracket = Boolean(tournament.bracket?.length);

  if (!hasGroups && !hasBracket) {
    return <p className="text-sm text-zinc-400">The schedule is published after registration closes.</p>;
  }

  return (
    <div className="space-y-8">
      {hasGroups ? (
        <div className="space-y-4">
          <p className="max-w-2xl text-sm leading-relaxed text-zinc-400">
            Room IDs are public. Passwords go to confirmed captains 30 minutes before the match and are not posted here.
            {tournament.format === "battle-royale"
              ? " This lobby layout is used for PUBG Mobile, Free Fire, and COD Mobile."
              : " Boards below are the published pairings."}
          </p>
          <div className="grid gap-4 lg:grid-cols-3">
            {tournament.groups?.map((group) => (
              <section key={group.name} className="rounded-2xl bg-white/[0.03] p-4 ring-1 ring-white/10">
                <h3 className="font-heading text-lg text-white">{group.name}</h3>
                <ul className="mt-3 space-y-3">
                  {group.matches.map((match) => (
                    <li key={match.id} className="rounded-xl bg-black/30 p-3 ring-1 ring-white/10">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-medium text-white">{match.label}</p>
                        <span className="text-[11px] tracking-wide text-red-400 uppercase">{statusCopy[match.status]}</span>
                      </div>
                      <dl className="mt-2 grid grid-cols-2 gap-2 text-xs text-zinc-400">
                        <div>
                          <dt>Date</dt>
                          <dd className="text-zinc-200">{formatDate(match.date)}</dd>
                        </div>
                        <div>
                          <dt>Time</dt>
                          <dd className="text-zinc-200">{match.time}</dd>
                        </div>
                        {match.map ? (
                          <div>
                            <dt>Map / board</dt>
                            <dd className="text-zinc-200">{match.map}</dd>
                          </div>
                        ) : null}
                        {match.roomId ? (
                          <div>
                            <dt>Room</dt>
                            <dd className="font-mono text-zinc-200">{match.roomId}</dd>
                          </div>
                        ) : null}
                      </dl>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      ) : null}
      {hasBracket ? (
        <div className="space-y-4">
          <div>
            <h3 className="font-heading text-xl text-white">Bracket</h3>
            <p className="mt-1 text-sm text-zinc-400">
              Round of 32 is used when a field needs it. This draw shows the rounds that are actually scheduled, from the first paired round through the final.
            </p>
          </div>
          <BracketView rounds={tournament.bracket ?? []} />
        </div>
      ) : null}
    </div>
  );
}
