"use client";

import { useState } from "react";
import type { StandingRow, Team } from "@/lib/types";
import { EmptyRow, SaveBar, SectionCard, useSectionSave } from "./shared";

const columns = [
  ["played", "Played"],
  ["wins", "Wins"],
  ["losses", "Losses"],
  ["draws", "Draws"],
  ["points", "Points"],
] as const;

type Column = (typeof columns)[number][0];
type Row = { teamId: string; name: string } & Record<Column, string>;

export function StandingsEditor({ slug, teams, standings }: { slug: string; teams: Team[]; standings: StandingRow[] }) {
  const [rows, setRows] = useState<Row[]>(() => {
    const saved = new Map(standings.map((row) => [row.teamId, row]));
    return teams
      .map((team) => {
        const row = saved.get(team.id);
        return {
          teamId: team.id,
          name: team.name,
          played: String(row?.played ?? 0),
          wins: String(row?.wins ?? 0),
          losses: String(row?.losses ?? 0),
          draws: String(row?.draws ?? 0),
          points: String(row?.points ?? 0),
        };
      })
      .sort((a, b) => Number(b.points) - Number(a.points) || a.name.localeCompare(b.name));
  });
  const form = useSectionSave(slug, "standings");

  if (!teams.length) {
    return (
      <SectionCard title="Results table" description="Played, wins, losses, draws, and points for every participant.">
        <EmptyRow>No participants yet. Approve teams in the Participants section, then enter their results here.</EmptyRow>
      </SectionCard>
    );
  }

  return (
    <SectionCard
      title="Results table"
      description="Enter each team’s totals."
    >
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>Team</th>
              {columns.map(([, label]) => (
                <th key={label}>{label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.teamId}>
                <td>{row.name}</td>
                {columns.map(([key, label]) => (
                  <td key={key}>
                    <input
                      type="number"
                      min={0}
                      inputMode="numeric"
                      className="h-9 w-20 rounded-md border border-white/15 bg-white/[0.03] px-2 text-sm text-white"
                      aria-label={`${label} for ${row.name}`}
                      value={row[key]}
                      onChange={(event) => {
                        form.touch();
                        setRows((current) => current.map((item) => (item.teamId === row.teamId ? { ...item, [key]: event.target.value } : item)));
                      }}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <SaveBar
        label="Save results"
        pending={form.pending}
        error={form.error}
        saved={form.saved}
        onSave={() =>
          form.save(
            rows.map((row) => ({
              teamId: row.teamId,
              played: row.played || "0",
              wins: row.wins || "0",
              losses: row.losses || "0",
              draws: row.draws || "0",
              points: row.points || "0",
            })),
          )
        }
      />
    </SectionCard>
  );
}
