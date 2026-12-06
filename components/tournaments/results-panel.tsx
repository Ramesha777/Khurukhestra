"use client";

import { Fragment, useState } from "react";
import { PublicBoard } from "@/components/battleground/public-board";
import { WorldCupBracket } from "@/components/tournaments/world-cup-bracket";
import { buildBracket } from "@/lib/tournaments/bracket";
import type { BattlegroundBoard } from "@/lib/battleground/types";
import { clubName, getClub } from "@/lib/data/teams";
import { isBattlegroundFormat } from "@/lib/labels";
import { teamLogoMap } from "@/lib/tournaments/logos";
import type { Tournament } from "@/lib/types";

export function ResultsPanel({ tournament, board }: { tournament: Tournament; board?: BattlegroundBoard | null }) {
  const [openTeam, setOpenTeam] = useState<string | null>(tournament.leaderboard?.[0]?.teamId ?? null);
  const posted = Boolean(board?.matches.some((match) => match.results.length));
  if (isBattlegroundFormat(tournament.format) && board?.ready && (posted || board.matches.some((match) => match.liveStream))) {
    return <PublicBoard tournamentId={tournament.slug} tournamentName={tournament.title} board={board} />;
  }
  if (isBattlegroundFormat(tournament.format) && !tournament.leaderboard?.length) {
    return <Empty title="Results publish after a match is scored." body="After the match is on the Schedule tab, open Lobbies and enter each team’s finishing position and kills. The total updates as you type, and saving the match publishes this table." />;
  }

  const published = tournament.format === "battle-royale" || isBattlegroundFormat(tournament.format);
  const mode = tournament.resultsFormat ?? (tournament.format === "bracket" ? "bracket" : "table");
  if (!published && mode === "bracket") return <BracketResults tournament={tournament} />;

  if (published) {
    const rows = tournament.leaderboard ?? [];
    if (!rows.length) {
      return <Empty title="Results publish after the first confirmed lobby." body="Placement points and eliminations will land in this table, with a match-by-match split for every team." />;
    }
    return (
      <div className="space-y-4">
        <div>
          <h3 className="font-heading text-2xl text-white">Leaderboard</h3>
          <p className="mt-1 text-sm text-zinc-400">Open a team to see placement points and kill points for each match.</p>
        </div>
        <div className="overflow-x-auto rounded-2xl ring-1 ring-white/10">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-white/[0.04] text-xs tracking-wide text-zinc-400 uppercase">
              <tr>
                <th className="px-4 py-3 font-medium">Rank</th>
                <th className="px-4 py-3 font-medium">Team</th>
                <th className="px-4 py-3 font-medium">Match played</th>
                <th className="px-4 py-3 font-medium">Position points</th>
                <th className="px-4 py-3 font-medium">Kill points</th>
                <th className="px-4 py-3 font-medium">Total points</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const expanded = openTeam === row.teamId;
                return (
                  <Fragment key={row.teamId}>
                    <tr className="border-t border-white/10">
                      <td className="px-4 py-3 font-heading text-lg text-red-300">{row.rank}</td>
                      <td className="px-4 py-3">
                        <button type="button" className="font-medium text-white hover:text-red-300" onClick={() => setOpenTeam(expanded ? null : row.teamId)} aria-expanded={expanded}>
                          {placedName(tournament, row.teamId)}
                        </button>
                      </td>
                      <td className="px-4 py-3 tabular-nums text-zinc-300">{row.played}</td>
                      <td className="px-4 py-3 tabular-nums text-zinc-300">{row.positionPoints}</td>
                      <td className="px-4 py-3 tabular-nums text-zinc-300">{row.killPoints}</td>
                      <td className="px-4 py-3 font-medium tabular-nums text-white">{row.total}</td>
                    </tr>
                    {expanded ? (
                      <tr key={`${row.teamId}-detail`} className="border-t border-white/5 bg-black/30">
                        <td colSpan={6} className="px-4 py-3">
                          <table className="w-full text-xs">
                            <thead className="text-zinc-500">
                              <tr>
                                <th className="py-1 text-left font-medium">Match</th>
                                <th className="py-1 text-left font-medium">Place</th>
                                <th className="py-1 text-left font-medium">Kills</th>
                                <th className="py-1 text-left font-medium">Position</th>
                                <th className="py-1 text-left font-medium">Kills pts</th>
                                <th className="py-1 text-left font-medium">Total</th>
                              </tr>
                            </thead>
                            <tbody>
                              {row.matches.map((match) => (
                                <tr key={match.label}>
                                  <td className="py-1 text-zinc-200">{match.label}</td>
                                  <td className="py-1 text-zinc-300">{match.placement}</td>
                                  <td className="py-1 text-zinc-300">{match.kills}</td>
                                  <td className="py-1 text-zinc-300">{match.positionPoints}</td>
                                  <td className="py-1 text-zinc-300">{match.killPoints}</td>
                                  <td className="py-1 text-white">{match.positionPoints + match.killPoints}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </td>
                      </tr>
                    ) : null}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  {
    const rows = tournament.standings ?? [];
    if (!rows.length) {
      return <Empty title="The table is published after round one." body="Played, wins, losses, draws, and points will stay in this order." />;
    }
    return (
      <div className="space-y-4">
        <h3 className="font-heading text-2xl text-white">Table rankings</h3>
        <Podium tournament={tournament} />
        <div className="overflow-x-auto rounded-2xl ring-1 ring-white/10">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-white/[0.04] text-xs tracking-wide text-zinc-400 uppercase">
              <tr>
                {["Team", "Played", "Wins", "Losses", "Draws", "Points"].map((heading) => (
                  <th key={heading} className="px-4 py-3 font-medium">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={row.teamId} className="border-t border-white/10">
                  <td className="px-4 py-3 font-medium text-white">
                    <span className="mr-3 text-zinc-500">{index + 1}</span>
                    {placedName(tournament, row.teamId)}
                  </td>
                  <td className="px-4 py-3 tabular-nums text-zinc-300">{row.played}</td>
                  <td className="px-4 py-3 tabular-nums text-zinc-300">{row.wins}</td>
                  <td className="px-4 py-3 tabular-nums text-zinc-300">{row.losses}</td>
                  <td className="px-4 py-3 tabular-nums text-zinc-300">{row.draws}</td>
                  <td className="px-4 py-3 font-medium tabular-nums text-white">{row.points}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }
}

function BracketResults({ tournament }: { tournament: Tournament }) {
  const rounds = tournament.bracket?.length
    ? tournament.bracket
    : buildBracket(tournament.teamLimit, tournament.teams.map((team) => team.name), tournament.slug);
  const final = rounds[rounds.length - 1]?.matches[0];

  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-heading text-2xl text-white">Bracket results</h3>
        <p className="mt-1 max-w-2xl text-sm text-zinc-400">
          {final?.winner
            ? `${final.winner} is 1st. The runner-up is 2nd, and the third-place match under the final decides 3rd.`
            : "Half the field is on the left and half is on the right. The final decides 1st and 2nd. The two semi-final losers play for 3rd."}
        </p>
      </div>
      <Podium tournament={tournament} />
      <WorldCupBracket rounds={rounds} prizes={tournament.prizes} title={tournament.title} logos={teamLogoMap(tournament.teams)} />
    </div>
  );
}

function placedName(tournament: Tournament, teamId: string) {
  return tournament.teams.find((team) => team.id === teamId)?.name ?? clubName(teamId);
}

function placedCaptain(tournament: Tournament, teamId: string) {
  return tournament.teams.find((team) => team.id === teamId)?.captain ?? getClub(teamId)?.captain ?? "";
}

function Podium({ tournament }: { tournament: Tournament }) {
  if (!tournament.placements?.length) return null;
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {tournament.placements.map((placement) => (
        <li key={`${placement.place}-${placement.teamId}`} className="rounded-2xl bg-gradient-to-br from-red-600/15 to-red-600/10 p-4 ring-1 ring-white/10">
          <p className="text-xs tracking-[0.16em] text-red-400 uppercase">{placement.place}</p>
          <p className="mt-2 font-heading text-xl text-white">{placedName(tournament, placement.teamId)}</p>
          <p className="text-xs text-zinc-400">{placedCaptain(tournament, placement.teamId)}</p>
        </li>
      ))}
    </ul>
  );
}

function Empty({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-white/15 px-6 py-14">
      <p className="font-heading text-2xl text-white">{title}</p>
      <p className="mt-2 max-w-xl text-sm text-zinc-400">{body}</p>
    </div>
  );
}
