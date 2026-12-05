"use client";

import { useState } from "react";
import type { BracketRound } from "@/lib/types";
import { EmptyRow, SaveBar, SectionCard, useSectionSave } from "./shared";

type Row = { matchId: string; round: string; teamA: string; teamB: string; scoreA: string; scoreB: string };

function known(name: string) {
  return name !== "TBD" && name !== "Bye" && name.trim() !== "" && !/^Slot \d+$/.test(name);
}

const scoreClass = "h-9 w-16 rounded-md border border-white/15 bg-white/[0.03] px-2 text-center text-sm text-white";

export function ScoresEditor({ slug, rounds }: { slug: string; rounds: BracketRound[] }) {
  const [rows, setRows] = useState<Row[]>(() =>
    rounds.flatMap((round) =>
      round.matches
        .filter((match) => known(match.teamA) && known(match.teamB))
        .map((match) => ({
          matchId: match.id,
          round: round.name,
          teamA: match.teamA,
          teamB: match.teamB,
          scoreA: match.scoreA ?? "",
          scoreB: match.scoreB ?? "",
        })),
    ),
  );
  const form = useSectionSave(slug, "scores");

  function update(matchId: string, patch: Partial<Row>) {
    form.touch();
    setRows((current) => current.map((row) => (row.matchId === matchId ? { ...row, ...patch } : row)));
  }

  return (
      <SectionCard title="Match scores" description="Scores show beside teams on the bracket.">
      {rows.length ? (
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Round</th>
                <th>Team</th>
                <th>Score</th>
                <th>Score</th>
                <th>Team</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.matchId}>
                  <td>{row.round}</td>
                  <td>{row.teamA}</td>
                  <td>
                    <input className={scoreClass} maxLength={4} aria-label={`Score for ${row.teamA}`} value={row.scoreA} onChange={(event) => update(row.matchId, { scoreA: event.target.value })} />
                  </td>
                  <td>
                    <input className={scoreClass} maxLength={4} aria-label={`Score for ${row.teamB}`} value={row.scoreB} onChange={(event) => update(row.matchId, { scoreB: event.target.value })} />
                  </td>
                  <td>{row.teamB}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyRow>No match has two teams yet. Fill the bracket from the participants first.</EmptyRow>
      )}
      {rows.length ? (
        <SaveBar
          label="Save scores"
          pending={form.pending}
          error={form.error}
          saved={form.saved}
          onSave={() => form.save(rows.map((row) => ({ matchId: row.matchId, scoreA: row.scoreA, scoreB: row.scoreB })))}
        />
      ) : null}
    </SectionCard>
  );
}
