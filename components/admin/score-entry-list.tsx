import { GroupMatchEntry } from "@/components/admin/group-match-entry";
import type { BattlegroundBoard } from "@/lib/battleground/types";

export function ScoreEntryList({ slug, board }: { slug: string; board: BattlegroundBoard }) {
  const names = new Map(board.entrants.map((team) => [team.id, team.name]));
  const groups = board.stages.flatMap((stage) =>
    stage.groups
      .filter((group) => group.teamIds.length >= 2 && group.matches.length)
      .map((group) => ({ stage, group })),
  );

  if (!groups.length) {
    return (
      <section className="card">
        <h2 className="text-lg font-semibold text-white">Enter scores</h2>
        <p className="mt-2 text-sm text-zinc-400">Group the teams on Participants, then set the match date on Schedule. The score sheet for that match opens here.</p>
      </section>
    );
  }

  return (
    <section className="card space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-white">Enter scores</h2>
        <p className="mt-1 text-sm text-zinc-400">Type a finishing position and kills for each team. Placement points and the total update on the row, and the highest total moves to the top. Saving publishes the match on the public Results tab.</p>
      </div>
      {groups.map(({ stage, group }) => (
        <GroupMatchEntry
          key={group.id}
          tournamentId={slug}
          groupName={`${stage.name} · ${group.name}`}
          teams={group.teamIds.map((id) => board.entrants.find((team) => team.id === id) ?? { id, name: names.get(id) ?? "Removed team", members: [] })}
          rules={board.rules}
          pointsPerKill={board.pointsPerKill}
          matches={board.matches
            .filter((match) => match.groupId === group.id)
            .map((match) => ({
              id: match.id,
              matchNumber: match.matchNumber,
              mapName: match.mapName,
              date: match.date,
              time: match.time,
              posted: match.results.length > 0,
              results: match.results.map((result) => ({ teamId: result.teamId, position: result.position, kills: result.kills })),
              players: match.players,
            }))}
        />
      ))}
    </section>
  );
}
