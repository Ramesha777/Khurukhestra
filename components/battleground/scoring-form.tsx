"use client";

import { useActionState, useState } from "react";
import { saveScoringAction, type ActionState } from "@/app/admin/battleground/actions";
import { SuccessNotice } from "@/components/notice-popup";
import { standardPlacementTable } from "@/lib/battleground/defaults";
import type { ScoringRule } from "@/lib/battleground/types";

const initial: ActionState = { error: "", ok: false };

export function ScoringForm({
  tournamentId,
  rules,
  pointsPerKill,
}: {
  tournamentId: string;
  rules: ScoringRule[];
  pointsPerKill: number | null;
}) {
  const [state, action, pending] = useActionState(saveScoringAction, initial);
  const [rows, setRows] = useState(() => (rules.length ? rules.map((rule) => ({ position: String(rule.position), points: String(rule.points) })) : [{ position: "1", points: "" }]));
  const [perKill, setPerKill] = useState(pointsPerKill === null ? "" : String(pointsPerKill));

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="tournamentId" value={tournamentId} />
      <label className="block text-sm text-zinc-300">
        Points per elimination
        <input
          name="pointsPerKill"
          inputMode="numeric"
          value={perKill}
          onChange={(event) => setPerKill(event.target.value)}
          className="mt-1 h-10 w-40 rounded-md border border-white/15 bg-white/[0.03] px-3 text-sm text-white"
          required
        />
      </label>
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>Finishing position</th>
              <th>Placement points</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={`${row.position}-${index}`}>
                <td>
                  <input name="position" inputMode="numeric" value={row.position} onChange={(event) => update(index, "position", event.target.value)} className="h-9 w-24 rounded-md border border-white/15 bg-transparent px-2 text-sm text-white" required />
                </td>
                <td>
                  <input name="points" inputMode="numeric" value={row.points} onChange={(event) => update(index, "points", event.target.value)} className="h-9 w-24 rounded-md border border-white/15 bg-transparent px-2 text-sm text-white" required />
                </td>
                <td>
                  <button type="button" className="review" onClick={() => setRows((current) => current.filter((_, rowIndex) => rowIndex !== index))}>
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn" onClick={() => setRows((current) => [...current, { position: String(current.length + 1), points: "" }])}>
          Add position
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => setRows(standardPlacementTable.map((rule) => ({ position: String(rule.position), points: String(rule.points) })))}
        >
          Load 12-place example
        </button>
        <button className="btn btn-primary" disabled={pending}>
          {pending ? "Saving…" : "Save scoring"}
        </button>
      </div>
      {state.error ? <p className="text-sm text-red-300">{state.error}</p> : null}
      <SuccessNotice active={state.ok && !pending} title="Scoring saved" message="Scoring saved for this tournament." />
      <p className="text-xs text-zinc-500">Saved matches keep the points from the moment they were posted. Open a match again to recalculate it.</p>
    </form>
  );

  function update(index: number, key: "position" | "points", value: string) {
    setRows((current) => current.map((row, rowIndex) => (rowIndex === index ? { ...row, [key]: value } : row)));
  }
}
