import type { StandingRow } from "@/lib/battleground/types";

export type QualifierTie = {
  slots: number;
  locked: { teamId: string; teamName: string }[];
  tied: { teamId: string; teamName: string; totalPoints: number; kills: number }[];
};

function sameLine(a: StandingRow, b: StandingRow) {
  return a.totalPoints === b.totalPoints && a.kills === b.kills && a.wins === b.wins;
}

export function qualifyGroup(rows: StandingRow[], count: number, picks: string[]): { teams: StandingRow[] } | { tie: QualifierTie } {
  if (count >= rows.length) return { teams: rows };
  const boundary = rows[count - 1];
  const next = rows[count];
  if (!boundary || !next || !sameLine(boundary, next)) return { teams: rows.slice(0, count) };

  const firstTied = rows.findIndex((row) => sameLine(row, boundary));
  const locked = rows.slice(0, firstTied);
  const tied = rows.filter((row) => sameLine(row, boundary));
  const slots = count - locked.length;
  const uniquePicks = [...new Set(picks)];
  const allowed = new Set(tied.map((row) => row.teamId));
  if (uniquePicks.length === slots && uniquePicks.every((id) => allowed.has(id))) {
    const chosen = tied.filter((row) => uniquePicks.includes(row.teamId));
    return { teams: [...locked, ...chosen] };
  }

  return {
    tie: {
      slots,
      locked: locked.map((row) => ({ teamId: row.teamId, teamName: row.teamName })),
      tied: tied.map((row) => ({ teamId: row.teamId, teamName: row.teamName, totalPoints: row.totalPoints, kills: row.kills })),
    },
  };
}
