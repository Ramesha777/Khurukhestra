import type { BattlegroundMatchView, ResultInput, ScoredResult, ScoringRule, StandingMatch, StandingRow } from "@/lib/battleground/types";

export function placementPoints(position: number, rules: ScoringRule[]) {
  return rules.find((rule) => rule.position === position)?.points;
}

export function scoreResult(input: ResultInput, rules: ScoringRule[], pointsPerKill: number): ScoredResult | null {
  const placement = placementPoints(input.position, rules);
  if (placement === undefined) return null;
  const killPoints = input.kills * pointsPerKill;
  return { ...input, placementPoints: placement, killPoints, totalPoints: placement + killPoints };
}

export function rankScoreboard<T extends { totalPoints: number; kills: number; teamName: string }>(rows: T[]) {
  return [...rows]
    .sort((a, b) => b.totalPoints - a.totalPoints || b.kills - a.kills || a.teamName.localeCompare(b.teamName))
    .map((row, index) => ({ ...row, rank: index + 1 }));
}

type FlatResult = {
  teamId: string;
  teamName: string;
  matchId: string;
  matchNumber: number;
  label: string;
  position: number;
  kills: number;
  placementPoints: number;
  killPoints: number;
  totalPoints: number;
};

export function flattenMatches(matches: BattlegroundMatchView[]): FlatResult[] {
  return matches.flatMap((match) =>
    match.results.map((result) => ({
      teamId: result.teamId,
      teamName: result.teamName,
      matchId: match.id,
      matchNumber: match.matchNumber,
      label: `${match.stageName} · ${match.groupName} · Match ${match.matchNumber}${match.mapName ? ` · ${match.mapName}` : ""}`,
      position: result.position,
      kills: result.kills,
      placementPoints: result.placementPoints,
      killPoints: result.killPoints,
      totalPoints: result.totalPoints,
    })),
  );
}

export function playerKillTotals(matches: BattlegroundMatchView[]) {
  const totals = new Map<string, { teamId: string; teamName: string; playerName: string; playerId: string; kills: number; matches: number }>();
  for (const match of matches) {
    const teamNames = new Map(match.results.map((result) => [result.teamId, result.teamName]));
    for (const player of match.players) {
      const key = `${player.teamId}\0${player.memberIndex}\0${player.playerId}\0${player.playerName}`;
      const current = totals.get(key) ?? {
        teamId: player.teamId,
        teamName: teamNames.get(player.teamId) ?? player.teamId,
        playerName: player.playerName,
        playerId: player.playerId,
        kills: 0,
        matches: 0,
      };
      current.kills += player.kills;
      current.matches += 1;
      totals.set(key, current);
    }
  }
  return [...totals.values()].sort((a, b) => b.kills - a.kills || a.playerName.localeCompare(b.playerName) || a.teamName.localeCompare(b.teamName));
}

export function aggregateStandings(rows: FlatResult[]): StandingRow[] {
  const latest = rows.reduce((max, row) => Math.max(max, row.matchNumber), 0);
  const teams = new Map<string, FlatResult[]>();
  for (const row of rows) {
    const list = teams.get(row.teamId) ?? [];
    list.push(row);
    teams.set(row.teamId, list);
  }

  const ranked = [...teams.entries()].map(([teamId, matches]) => {
    const ordered = [...matches].sort((a, b) => a.matchNumber - b.matchNumber || a.label.localeCompare(b.label));
    const lastInRound = ordered.find((match) => match.matchNumber === latest);
    const ownLast = ordered[ordered.length - 1];
    const line: StandingMatch[] = ordered.map((match) => ({
      matchId: match.matchId,
      label: match.label,
      position: match.position,
      kills: match.kills,
      placementPoints: match.placementPoints,
      killPoints: match.killPoints,
      totalPoints: match.totalPoints,
    }));
    return {
      teamId,
      teamName: ordered[0]?.teamName ?? teamId,
      played: ordered.length,
      kills: ordered.reduce((sum, match) => sum + match.kills, 0),
      placementPoints: ordered.reduce((sum, match) => sum + match.placementPoints, 0),
      killPoints: ordered.reduce((sum, match) => sum + match.killPoints, 0),
      totalPoints: ordered.reduce((sum, match) => sum + match.totalPoints, 0),
      wins: ordered.filter((match) => match.position === 1).length,
      matches: line,
      playedLatest: lastInRound ? 1 : 0,
      lastPosition: lastInRound?.position ?? ownLast?.position ?? 9999,
      lastTotal: lastInRound?.totalPoints ?? ownLast?.totalPoints ?? 0,
    };
  });

  ranked.sort(
    (a, b) =>
      b.totalPoints - a.totalPoints ||
      b.kills - a.kills ||
      b.wins - a.wins ||
      b.playedLatest - a.playedLatest ||
      a.lastPosition - b.lastPosition ||
      b.lastTotal - a.lastTotal ||
      a.teamName.localeCompare(b.teamName),
  );

  return ranked.map((row, index) => ({
    rank: index + 1,
    teamId: row.teamId,
    teamName: row.teamName,
    played: row.played,
    kills: row.kills,
    placementPoints: row.placementPoints,
    killPoints: row.killPoints,
    totalPoints: row.totalPoints,
    wins: row.wins,
    matches: row.matches,
  }));
}
