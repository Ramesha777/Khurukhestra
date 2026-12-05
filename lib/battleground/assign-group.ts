import type { TeamStatus, Tournament } from "@/lib/types";

const verified = new Set<TeamStatus>(["confirmed", "checked-in"]);

export function isVerifiedTeam(status: TeamStatus) {
  return verified.has(status);
}

export function verifiedTeams(tournament: Tournament) {
  return tournament.teams.filter((team) => isVerifiedTeam(team.status));
}

export function unverifiedTeamIds(tournament: Tournament, teamIds: string[]) {
  const allowed = new Set(verifiedTeams(tournament).map((team) => team.id));
  return teamIds.filter((id) => !allowed.has(id));
}
