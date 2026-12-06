import type { Team } from "@/lib/types";

export function teamLogoMap(teams: Pick<Team, "name" | "logoUrl">[]) {
  return Object.fromEntries(teams.flatMap((team) => (team.logoUrl ? [[team.name, team.logoUrl] as const] : [])));
}
