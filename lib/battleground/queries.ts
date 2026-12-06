import { readFileSync } from "node:fs";
import { join } from "node:path";
import { unstable_cache } from "next/cache";
import { cache } from "react";
import { verifiedTeams } from "@/lib/battleground/assign-group";
import { isBattlegroundFormat } from "@/lib/labels";
import { createSupabase } from "@/lib/supabase/server";
import { findTournament } from "@/lib/tournaments/store";
import type { Tournament } from "@/lib/types";
import type { BattlegroundBoard, BattlegroundMatchView, Entrant, ScoringRule } from "@/lib/battleground/types";
import { liveStreamsByMatch } from "@/lib/live-stream-queries";

let setupSql = "";
let scheduleSql = "";

export function battlegroundSetupSql() {
  setupSql ||= readFileSync(join(process.cwd(), "supabase/migrations/20261205120000_battleground.sql"), "utf8");
  return setupSql;
}

export function matchScheduleSql() {
  scheduleSql ||= readFileSync(join(process.cwd(), "supabase/migrations/20261205143000_battleground_match_schedule.sql"), "utf8");
  return scheduleSql;
}

function entrantFrom(team: Tournament["teams"][number]): Entrant {
  return {
    id: team.id,
    name: team.name,
    members: (team.members ?? []).filter((member) => member.name || member.playerId),
  };
}

export function listEntrants(tournament: Tournament): Entrant[] {
  return tournament.teams.map(entrantFrom).sort((a, b) => a.name.localeCompare(b.name));
}

export function placeableEntrants(tournament: Tournament): Entrant[] {
  return verifiedTeams(tournament).map(entrantFrom).sort((a, b) => a.name.localeCompare(b.name));
}

function tableMissing(error: { code?: string; message?: string }) {
  return error.code === "PGRST205" || /could not find the table|schema cache/i.test(error.message ?? "");
}

export async function battlegroundReady() {
  const { error } = await createSupabase().from("battleground_stages").select("id").limit(1);
  if (!error) return true;
  if (tableMissing(error)) return false;
  throw new Error(error.message);
}

const emptyBoard = (entrants: Entrant[] = []): BattlegroundBoard => ({
  ready: false,
  scheduleReady: false,
  pointsPerKill: null,
  publishMvp: false,
  rules: [],
  stages: [],
  matches: [],
  entrants,
});

function columnMissing(error: { code?: string; message?: string }) {
  return error.code === "42703" || /column .* does not exist/i.test(error.message ?? "");
}

export const loadPublicBattleground = cache((slug: string) =>
  unstable_cache(
    async () => {
      const tournament = await findTournament(slug);
      if (!tournament || !isBattlegroundFormat(tournament.format)) return null;
      return loadBattleground(tournament);
    },
    ["battleground-board", slug],
    { revalidate: 30, tags: ["tournaments", "battleground"] },
  )(),
);

export async function loadBattleground(tournament: Tournament): Promise<BattlegroundBoard> {
  const entrants = listEntrants(tournament);
  const supabase = createSupabase();
  const tournamentId = tournament.slug;
  const [settings, rules, stages, groups, rosters, scheduledMatches, results] = await Promise.all([
    supabase.from("battleground_settings").select("points_per_kill, publish_mvp").eq("tournament_id", tournamentId).maybeSingle(),
    supabase.from("battleground_scoring_rules").select("position, points").eq("tournament_id", tournamentId).order("position"),
    supabase.from("battleground_stages").select("id, name, sort_order").eq("tournament_id", tournamentId).order("sort_order"),
    supabase.from("battleground_groups").select("id, stage_id, name, sort_order").eq("tournament_id", tournamentId).order("sort_order"),
    supabase.from("battleground_group_teams").select("group_id, team_id").eq("tournament_id", tournamentId),
    supabase.from("battleground_matches").select("id, group_id, match_number, map_name, match_date, match_time, room_id").eq("tournament_id", tournamentId).order("match_number"),
    supabase.from("battleground_match_results").select("match_id, team_id, finishing_position, placement_points, kills, kill_points, total_points").eq("tournament_id", tournamentId),
  ]);
  if (scheduledMatches.error && tableMissing(scheduledMatches.error)) return emptyBoard(entrants);
  let publishMvp = false;
  let scoring: { error: { message: string } | null; data: { points_per_kill: number } | null } = settings;
  if (settings.error && columnMissing(settings.error)) {
    const fallback = await supabase.from("battleground_settings").select("points_per_kill").eq("tournament_id", tournamentId).maybeSingle();
    scoring = fallback;
  } else if (settings.data) {
    publishMvp = Boolean(settings.data.publish_mvp);
  }
  const scheduleReady = !scheduledMatches.error;
  const matches = scheduleReady
    ? scheduledMatches
    : columnMissing(scheduledMatches.error)
      ? await supabase.from("battleground_matches").select("id, group_id, match_number, map_name").eq("tournament_id", tournamentId).order("match_number")
      : scheduledMatches;

  for (const result of [scoring, rules, stages, groups, rosters, matches, results]) {
    if (result.error) {
      if (tableMissing(result.error)) return emptyBoard(entrants);
      throw new Error(result.error.message);
    }
  }

  const names = new Map(entrants.map((team) => [team.id, team.name]));
  const stageRows = stages.data ?? [];
  const groupRows = groups.data ?? [];
  const rosterRows = rosters.data ?? [];
  const matchRows = matches.data ?? [];
  const resultRows = results.data ?? [];
  const playerQuery = await supabase
    .from("battleground_player_kills")
    .select("match_id, team_id, member_index, player_name, player_game_id, kills")
    .eq("tournament_id", tournamentId);
  const playerRows = playerQuery.error && tableMissing(playerQuery.error) ? [] : playerQuery.data ?? [];
  if (playerQuery.error && !tableMissing(playerQuery.error)) throw new Error(playerQuery.error.message);
  const streamRows = await liveStreamsByMatch(tournamentId, matchRows.map((match) => match.id));

  const when = (match: { id: string; match_date?: string | null; match_time?: string | null; room_id?: string | null }) => ({
    date: String(match.match_date ?? "").slice(0, 10),
    time: match.match_time ?? "",
    roomId: match.room_id ?? "",
  });

  const matchViews: BattlegroundMatchView[] = matchRows.map((match) => {
    const group = groupRows.find((item) => item.id === match.group_id);
    const stage = stageRows.find((item) => item.id === group?.stage_id);
    return {
      id: match.id,
      stageId: stage?.id ?? "",
      stageName: stage?.name ?? "Stage",
      groupId: match.group_id,
      groupName: group?.name ?? "Group",
      matchNumber: match.match_number,
      mapName: match.map_name ?? "",
      ...when(match),
      liveStream: streamRows.get(match.id),
      players: playerRows
        .filter((player) => player.match_id === match.id)
        .map((player) => ({
          teamId: player.team_id,
          memberIndex: player.member_index,
          playerName: player.player_name,
          playerId: player.player_game_id,
          kills: player.kills,
        })),
      results: resultRows
        .filter((result) => result.match_id === match.id)
        .map((result) => ({
          teamId: result.team_id,
          teamName: names.get(result.team_id) ?? result.team_id,
          position: result.finishing_position,
          placementPoints: result.placement_points,
          kills: result.kills,
          killPoints: result.kill_points,
          totalPoints: result.total_points,
        })),
    };
  });

  return {
    ready: true,
    scheduleReady,
    pointsPerKill: scoring.data?.points_per_kill ?? null,
    publishMvp,
    rules: ((rules.data ?? []) as ScoringRule[]).slice().sort((a, b) => a.position - b.position),
    entrants,
    matches: matchViews.sort((a, b) => a.stageName.localeCompare(b.stageName) || a.groupName.localeCompare(b.groupName) || a.matchNumber - b.matchNumber),
    stages: stageRows.map((stage) => ({
      id: stage.id,
      name: stage.name,
      groups: groupRows
        .filter((group) => group.stage_id === stage.id)
        .map((group) => ({
          id: group.id,
          name: group.name,
          teamIds: rosterRows.filter((team) => team.group_id === group.id).map((team) => team.team_id),
          matches: matchRows
            .filter((match) => match.group_id === group.id)
            .map((match) => ({
              id: match.id,
              matchNumber: match.match_number,
              mapName: match.map_name ?? "",
              ...when(match),
              posted: resultRows.some((result) => result.match_id === match.id),
            })),
        })),
    })),
  };
}
