import { WorldCupBracket } from "@/components/tournaments/world-cup-bracket";
import { isBattlegroundFormat } from "@/lib/labels";
import type { BattlegroundBoard } from "@/lib/battleground/types";
import { formatDate } from "@/lib/format";
import { teamLogoMap } from "@/lib/tournaments/logos";
import type { Tournament } from "@/lib/types";

const statusCopy = {
  upcoming: "Upcoming",
  live: "Live",
  completed: "Completed",
};

export function SchedulePanel({ tournament, board = null }: { tournament: Tournament; board?: BattlegroundBoard | null }) {
  const liveStages = board?.ready ? board.stages.filter((stage) => stage.groups.length) : [];
  const lobbyStages = liveStages
    .map((stage) => ({ ...stage, groups: stage.groups.filter((group) => group.matches.length) }))
    .filter((stage) => stage.groups.length);
  const scheduledNames = new Set(lobbyStages.flatMap((stage) => stage.groups.map((group) => group.name.trim().toLowerCase())));
  const published = (tournament.groups ?? []).filter((group) => group.matches.length && !scheduledNames.has(group.name.trim().toLowerCase()));
  const hasBracket = Boolean(tournament.bracket?.length);
  const stagesToShow = lobbyStages.length ? lobbyStages : published.length ? [] : liveStages;

  if (!stagesToShow.length && !published.length && !hasBracket) {
    return <p className="text-sm text-zinc-400">The schedule is published after registration closes.</p>;
  }

  return (
    <div className="space-y-8">
      {stagesToShow.length ? (
        <div className="space-y-4">
          <p className="max-w-2xl text-sm leading-relaxed text-zinc-400">
            Match times and room IDs for each group. Use Filter on the Participants tab to see the teams in a group. Room IDs are public. Passwords go to confirmed captains 30 minutes before the match and are not posted here.
          </p>
          {stagesToShow.map((stage) => (
            <section key={stage.id} className="space-y-3">
              <h3 className="font-heading text-xl text-white">{stage.name}</h3>
              <div className="grid gap-4 lg:grid-cols-2">
                {stage.groups.map((group) => (
                  <article key={group.id} className="rounded-2xl bg-white/[0.03] p-4 ring-1 ring-white/10">
                    <h4 className="font-heading text-lg text-white">
                      {group.name}
                      <span className="ml-2 text-sm font-normal text-zinc-400">{group.teamIds.length} {group.teamIds.length === 1 ? "team" : "teams"}</span>
                    </h4>
                    {group.matches.length ? (
                      <ul className="mt-3 space-y-2">
                        {group.matches.map((match) => (
                          <li key={match.id} className="rounded-xl bg-black/30 p-3 text-sm ring-1 ring-white/10">
                            <p className="font-medium text-white">
                              Match {match.matchNumber}
                              {match.mapName ? ` · ${match.mapName}` : ""}
                            </p>
                            <p className="mt-1 text-zinc-400">
                              {[match.date ? formatDate(match.date) : "", match.time, match.roomId ? `Room ${match.roomId}` : ""].filter(Boolean).join(" · ") || "Time to be announced"}
                            </p>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-2 text-sm text-zinc-400">No matches scheduled yet.</p>
                    )}
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : null}
      {published.length ? (
        <div className="space-y-4">
          <p className="max-w-2xl text-sm leading-relaxed text-zinc-400">
            Room IDs are public. Passwords go to confirmed captains 30 minutes before the match and are not posted here.
            {isBattlegroundFormat(tournament.format)
              ? " This lobby layout is used for PUBG Mobile, Free Fire, and COD Mobile."
              : " Boards below are the published pairings."}
          </p>
          <div className="grid gap-4 lg:grid-cols-3">
            {published.map((group) => (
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
              Half the field is on the left and half is on the right. The final is in the center, and the draw follows the registration limit.
            </p>
          </div>
          <WorldCupBracket rounds={tournament.bracket ?? []} prizes={tournament.prizes} title={tournament.title} logos={teamLogoMap(tournament.teams)} />
        </div>
      ) : null}
    </div>
  );
}
