"use client";

import Link from "next/link";
import { useActionState, useMemo, useState } from "react";
import { saveMatchResultsAction, type ActionState } from "@/app/admin/battleground/actions";
import { SuccessNotice } from "@/components/notice-popup";
import { placementPoints } from "@/lib/battleground/score";
import type { Entrant, PlayerKillView, ScoringRule } from "@/lib/battleground/types";

const initial: ActionState = { error: "", ok: false };

export function MatchResultForm({
  tournamentId,
  matchId,
  teams,
  rules,
  pointsPerKill,
  existing,
  existingPlayers = [],
}: {
  tournamentId: string;
  matchId: string;
  teams: Entrant[];
  rules: ScoringRule[];
  pointsPerKill: number | null;
  existing: { teamId: string; position: number; kills: number }[];
  existingPlayers?: PlayerKillView[];
}) {
  const [state, action, pending] = useActionState(saveMatchResultsAction, initial);
  const [rows, setRows] = useState(() =>
    teams.map((team) => {
      const saved = existing.find((result) => result.teamId === team.id);
      return {
        teamId: team.id,
        name: team.name,
        position: saved ? String(saved.position) : "",
        kills: saved ? String(saved.kills) : "",
        players: team.members.map((member) => {
          const savedPlayer = existingPlayers.find((player) => player.teamId === team.id && player.playerId === member.playerId && player.playerName === member.name);
          return { name: member.name, playerId: member.playerId, kills: savedPlayer ? String(savedPlayer.kills) : "" };
        }),
      };
    }),
  );

  const duplicatePositions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const row of rows) {
      if (!row.position) continue;
      counts.set(row.position, (counts.get(row.position) ?? 0) + 1);
    }
    return new Set([...counts.entries()].filter(([, count]) => count > 1).map(([position]) => position));
  }, [rows]);

  const ranked = useMemo(() => {
    const scored = rows.map((row) => {
      const position = Number(row.position);
      const killsReady = row.players.length ? row.players.every((player) => player.kills.trim() !== "") : row.kills.trim() !== "";
      const killCount = row.players.length ? row.players.reduce((sum, player) => sum + (Number(player.kills) || 0), 0) : Number(row.kills);
      const placement = Number.isInteger(position) && position > 0 ? placementPoints(position, rules) : undefined;
      const killScore = killsReady && pointsPerKill !== null && Number.isInteger(killCount) && killCount >= 0 ? killCount * pointsPerKill : undefined;
      const total = placement !== undefined && killScore !== undefined ? placement + killScore : undefined;
      return { ...row, killCount, placement, killScore, total };
    });
    const ready = scored
      .filter((row) => row.total !== undefined)
      .sort((a, b) => (b.total ?? 0) - (a.total ?? 0) || b.killCount - a.killCount || a.name.localeCompare(b.name))
      .map((row, index) => ({ ...row, rank: index + 1 }));
    const waiting = scored.filter((row) => row.total === undefined).map((row) => ({ ...row, rank: null }));
    return [...ready, ...waiting];
  }, [rows, rules, pointsPerKill]);

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="tournamentId" value={tournamentId} />
      <input type="hidden" name="matchId" value={matchId} />
      <p className="text-sm text-zinc-400">Enter a finishing position and kills for every team. Placement and kill points add themselves, and the list moves the highest total to the top.</p>
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>Rank</th>
              <th>Team</th>
              <th>Position</th>
              <th>Kills</th>
              <th>Placement</th>
              <th>Kill points</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {ranked.map((row) => (
                <tr key={row.teamId}>
                  <td className="tabular-nums">{row.rank ?? "—"}</td>
                  <td>
                    <input type="hidden" name="teamId" value={row.teamId} />
                    <div>{row.name}</div>
                    {row.players.length ? (
                      <ul className="mt-2 space-y-1">
                        {row.players.map((player, playerIndex) => (
                          <li key={`${player.playerId}-${playerIndex}`} className="flex items-center gap-2 text-xs text-zinc-400">
                            <input type="hidden" name="playerTeamId" value={row.teamId} />
                            <input type="hidden" name="playerName" value={player.name} />
                            <input type="hidden" name="playerGameId" value={player.playerId} />
                            <span className="min-w-0 flex-1 truncate">{player.name}{player.playerId ? ` · ${player.playerId}` : ""}</span>
                            <input
                              name="playerKills"
                              inputMode="numeric"
                              aria-label={`${player.name} kills`}
                              value={player.kills}
                              onChange={(event) => updatePlayer(row.teamId, playerIndex, event.target.value)}
                              className="h-8 w-16 rounded-md border border-white/15 bg-transparent px-2 text-sm text-white"
                              required
                            />
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </td>
                  <td>
                    <input
                      name="position"
                      inputMode="numeric"
                      value={row.position}
                      onChange={(event) => update(row.teamId, "position", event.target.value)}
                      aria-invalid={duplicatePositions.has(row.position)}
                      aria-label={`${row.name} finishing position`}
                      className="h-9 w-20 rounded-md border border-white/15 bg-transparent px-2 text-sm text-white"
                      required
                    />
                  </td>
                  <td>
                    {row.players.length ? (
                      <>
                        <input type="hidden" name="kills" value={String(row.killCount)} />
                        <span className="tabular-nums">{row.killCount}</span>
                      </>
                    ) : (
                      <input name="kills" inputMode="numeric" value={row.kills} onChange={(event) => update(row.teamId, "kills", event.target.value)} aria-label={`${row.name} kills`} className="h-9 w-20 rounded-md border border-white/15 bg-transparent px-2 text-sm text-white" required />
                    )}
                  </td>
                  <td className="tabular-nums">{row.placement ?? "—"}</td>
                  <td className="tabular-nums">{row.killScore ?? "—"}</td>
                  <td className="tabular-nums font-semibold text-white">{row.total ?? "—"}</td>
                </tr>
            ))}
          </tbody>
        </table>
      </div>
      {duplicatePositions.size ? <p className="text-sm text-red-300">Each finishing position can only be used once.</p> : null}
      {pointsPerKill === null || !rules.length ? <p className="text-sm text-red-300">Open the Scoring tab and save placement points before posting this match. <Link className="underline" href={`/admin/tournaments/${tournamentId}/battleground/scoring`}>Scoring</Link></p> : null}
      {state.error ? <p className="text-sm text-red-300">{state.error}</p> : null}
      <SuccessNotice active={state.ok && !pending} title="Match posted" message="Standings update on the public page." />
      <button className="btn btn-primary" disabled={pending || pointsPerKill === null || !rules.length || duplicatePositions.size > 0}>
        {pending ? "Saving…" : "Save match"}
      </button>
    </form>
  );

  function update(teamId: string, key: "position" | "kills", value: string) {
    setRows((current) => current.map((row) => (row.teamId === teamId ? { ...row, [key]: value } : row)));
  }

  function updatePlayer(teamId: string, playerIndex: number, value: string) {
    setRows((current) => current.map((row) => row.teamId === teamId ? {
      ...row,
      players: row.players.map((player, itemIndex) => itemIndex === playerIndex ? { ...player, kills: value } : player),
    } : row));
  }
}
