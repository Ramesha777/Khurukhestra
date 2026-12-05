"use client";

import { useActionState, useMemo, useState } from "react";
import { saveMatchResultsAction, type ActionState } from "@/app/admin/battleground/actions";
import { placementPoints } from "@/lib/battleground/score";
import type { Entrant, ScoringRule } from "@/lib/battleground/types";

const initial: ActionState = { error: "", ok: false };

export function MatchResultForm({
  tournamentId,
  matchId,
  teams,
  rules,
  pointsPerKill,
  existing,
}: {
  tournamentId: string;
  matchId: string;
  teams: Entrant[];
  rules: ScoringRule[];
  pointsPerKill: number | null;
  existing: { teamId: string; position: number; kills: number }[];
}) {
  const [state, action, pending] = useActionState(saveMatchResultsAction, initial);
  const [rows, setRows] = useState(() =>
    teams.map((team) => {
      const saved = existing.find((result) => result.teamId === team.id);
      return { teamId: team.id, name: team.name, position: saved ? String(saved.position) : "", kills: saved ? String(saved.kills) : "" };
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

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="tournamentId" value={tournamentId} />
      <input type="hidden" name="matchId" value={matchId} />
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>Team</th>
              <th>Position</th>
              <th>Kills</th>
              <th>Placement</th>
              <th>Kill points</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => {
              const position = Number(row.position);
              const killCount = Number(row.kills);
              const placement = Number.isInteger(position) && position > 0 ? placementPoints(position, rules) : undefined;
              const killScore = pointsPerKill !== null && Number.isInteger(killCount) && killCount >= 0 ? killCount * pointsPerKill : undefined;
              const total = placement !== undefined && killScore !== undefined ? placement + killScore : undefined;
              return (
                <tr key={row.teamId}>
                  <td>
                    <input type="hidden" name="teamId" value={row.teamId} />
                    {row.name}
                  </td>
                  <td>
                    <input
                      name="position"
                      inputMode="numeric"
                      value={row.position}
                      onChange={(event) => update(index, "position", event.target.value)}
                      aria-invalid={duplicatePositions.has(row.position)}
                      className="h-9 w-20 rounded-md border border-white/15 bg-transparent px-2 text-sm text-white"
                      required
                    />
                  </td>
                  <td>
                    <input name="kills" inputMode="numeric" value={row.kills} onChange={(event) => update(index, "kills", event.target.value)} className="h-9 w-20 rounded-md border border-white/15 bg-transparent px-2 text-sm text-white" required />
                  </td>
                  <td>{placement ?? "—"}</td>
                  <td>{killScore ?? "—"}</td>
                  <td>{total ?? "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {duplicatePositions.size ? <p className="text-sm text-red-300">Each finishing position can only be used once.</p> : null}
      {pointsPerKill === null || !rules.length ? <p className="text-sm text-red-300">Save the scoring table before posting this match.</p> : null}
      {state.error ? <p className="text-sm text-red-300">{state.error}</p> : null}
      {state.ok ? <p className="text-sm text-emerald-300">Match posted. Standings update on the public page.</p> : null}
      <button className="btn btn-primary" disabled={pending || pointsPerKill === null || !rules.length || duplicatePositions.size > 0}>
        {pending ? "Saving…" : "Save match"}
      </button>
    </form>
  );

  function update(index: number, key: "position" | "kills", value: string) {
    setRows((current) => current.map((row, rowIndex) => (rowIndex === index ? { ...row, [key]: value } : row)));
  }
}
