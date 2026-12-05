"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { unverifiedTeamIds } from "@/lib/battleground/assign-group";
import { firstIssue, groupSchema, matchResultSchema, matchSchema, rosterSchema, scoringConfigSchema, stageSchema } from "@/lib/battleground/schema";
import { scoreResult } from "@/lib/battleground/score";
import { isBattlegroundFormat } from "@/lib/labels";
import { createSupabase } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/admin-auth";
import { findTournament } from "@/lib/tournaments/store";
import { loadBattleground } from "@/lib/battleground/queries";
import { z } from "zod";

export type ActionState = { error: string; ok: boolean };

function refresh(slug: string, matchId?: string) {
  revalidatePath(`/tournaments/${slug}`);
  revalidatePath(`/admin/tournaments/${slug}`);
  revalidatePath(`/admin/tournaments/${slug}/battleground`);
  revalidatePath(`/admin/tournaments/${slug}/battleground/scoring`);
  revalidatePath(`/admin/tournaments/${slug}/battleground/standings`);
  if (matchId) revalidatePath(`/admin/tournaments/${slug}/battleground/matches/${matchId}`);
}

async function eventOrRedirect(slug: string) {
  const tournament = await findTournament(slug);
  if (!tournament || !isBattlegroundFormat(tournament.format)) redirect("/admin/tournaments");
  return tournament;
}

function fail(slug: string, code: string): never {
  redirect(`/admin/tournaments/${slug}/battleground?error=${code}`);
}

function safeReturn(slug: string, raw: string) {
  const fallback = `/admin/tournaments/${slug}/battleground`;
  if (!raw.startsWith(`/admin/tournaments/${slug}`) || raw.includes("..")) return fallback;
  const query = raw.indexOf("?");
  const path = query === -1 ? raw : raw.slice(0, query);
  const params = new URLSearchParams(query === -1 ? "" : raw.slice(query + 1));
  params.delete("assignError");
  params.delete("assigned");
  params.delete("removed");
  const rest = params.toString();
  return rest ? `${path}?${rest}` : path;
}

function finish(path: string, code?: string, success: "assigned" | "removed" = "assigned"): never {
  const query = path.indexOf("?");
  const pathname = query === -1 ? path : path.slice(0, query);
  const params = new URLSearchParams(query === -1 ? "" : path.slice(query + 1));
  params.delete("assignError");
  params.delete("assigned");
  params.delete("removed");
  if (code) params.set("assignError", code);
  else params.set(success, "1");
  const rest = params.toString();
  redirect(rest ? `${pathname}?${rest}` : pathname);
}

export async function createStageAction(formData: FormData) {
  await requireAdmin();
  const parsed = stageSchema.safeParse({ tournamentId: formData.get("tournamentId"), name: formData.get("name") });
  if (!parsed.success) fail(String(formData.get("tournamentId") ?? ""), "stage");
  const tournament = await eventOrRedirect(parsed.data.tournamentId);
  const supabase = createSupabase();
  const { count } = await supabase.from("battleground_stages").select("id", { count: "exact", head: true }).eq("tournament_id", tournament.slug);
  const { error } = await supabase.from("battleground_stages").insert({ tournament_id: tournament.slug, name: parsed.data.name, sort_order: count ?? 0 });
  if (error) fail(tournament.slug, "duplicate");
  refresh(tournament.slug);
}

export async function createGroupAction(formData: FormData) {
  await requireAdmin();
  const parsed = groupSchema.safeParse({
    tournamentId: formData.get("tournamentId"),
    stageId: formData.get("stageId"),
    name: formData.get("name"),
  });
  if (!parsed.success) fail(String(formData.get("tournamentId") ?? ""), "group");
  const tournament = await eventOrRedirect(parsed.data.tournamentId);
  const supabase = createSupabase();
  const { count } = await supabase.from("battleground_groups").select("id", { count: "exact", head: true }).eq("stage_id", parsed.data.stageId);
  const { error } = await supabase.from("battleground_groups").insert({
    tournament_id: tournament.slug,
    stage_id: parsed.data.stageId,
    name: parsed.data.name,
    sort_order: count ?? 0,
  });
  if (error) fail(tournament.slug, "duplicate");
  refresh(tournament.slug);
}

export async function saveRosterAction(formData: FormData) {
  await requireAdmin();
  const parsed = rosterSchema.safeParse({
    tournamentId: formData.get("tournamentId"),
    groupId: formData.get("groupId"),
    teamIds: formData.getAll("teamId").map(String),
  });
  if (!parsed.success) fail(String(formData.get("tournamentId") ?? ""), "roster");
  const tournament = await eventOrRedirect(parsed.data.tournamentId);
  const board = await loadBattleground(tournament);
  const group = board.stages.flatMap((stage) => stage.groups).find((item) => item.id === parsed.data.groupId);
  const stage = board.stages.find((item) => item.groups.some((entry) => entry.id === parsed.data.groupId));
  if (!group || !stage) fail(tournament.slug, "roster");
  const alreadyHere = new Set(group.teamIds);
  const newcomers = parsed.data.teamIds.filter((id) => !alreadyHere.has(id));
  if (unverifiedTeamIds(tournament, newcomers).length) fail(tournament.slug, "unverified");
  const taken = new Set(board.stages.flatMap((item) => item.groups).filter((item) => item.id !== group.id).flatMap((item) => item.teamIds));
  if (parsed.data.teamIds.some((id) => taken.has(id))) fail(tournament.slug, "assigned");
  const supabase = createSupabase();
  const removed = await supabase.from("battleground_group_teams").delete().eq("group_id", parsed.data.groupId);
  if (removed.error) fail(tournament.slug, "save");
  if (parsed.data.teamIds.length) {
    const { error } = await supabase.from("battleground_group_teams").insert(
      parsed.data.teamIds.map((teamId) => ({ group_id: parsed.data.groupId, tournament_id: tournament.slug, team_id: teamId })),
    );
    if (error) fail(tournament.slug, "save");
  }
  refresh(tournament.slug);
}

export async function assignTeamsToGroup(formData: FormData) {
  await requireAdmin();
  const slug = String(formData.get("tournamentId") ?? "");
  const tournament = await eventOrRedirect(slug);
  const path = safeReturn(tournament.slug, String(formData.get("returnTo") ?? ""));
  const teamIds = [...new Set(formData.getAll("teamId").map(String).filter(Boolean))];
  if (unverifiedTeamIds(tournament, teamIds).length) finish(path, "unverified");
  if (teamIds.length < 2) finish(path, "few");

  const board = await loadBattleground(tournament);
  if (!board.ready) finish(path, "save");

  const groupIdRaw = String(formData.get("groupId") ?? "");
  const stageName = String(formData.get("stageName") ?? "").trim();
  const groupName = String(formData.get("groupName") ?? "").trim();
  const useExisting = z.string().uuid().safeParse(groupIdRaw).success;
  const supabase = createSupabase();

  let stage = useExisting
    ? board.stages.find((item) => item.groups.some((group) => group.id === groupIdRaw))
    : board.stages.find((item) => item.name.toLowerCase() === stageName.toLowerCase());
  if (useExisting && !stage) finish(path, "group");
  if (!useExisting && stageName.length < 2) finish(path, "stage");
  if (!useExisting && groupName.length < 2) finish(path, "group");

  if (!stage) {
    const { count } = await supabase.from("battleground_stages").select("id", { count: "exact", head: true }).eq("tournament_id", tournament.slug);
    const created = await supabase
      .from("battleground_stages")
      .insert({ tournament_id: tournament.slug, name: stageName, sort_order: count ?? 0 })
      .select("id")
      .single();
    if (created.error || !created.data) finish(path, created.error?.code === "23505" ? "duplicate" : "save");
    stage = { id: created.data.id, name: stageName, groups: [] };
  }

  let group = useExisting
    ? stage.groups.find((item) => item.id === groupIdRaw)
    : stage.groups.find((item) => item.name.toLowerCase() === groupName.toLowerCase());
  if (useExisting && !group) finish(path, "group");

  const taken = new Set(board.stages.flatMap((item) => item.groups).filter((item) => item.id !== group?.id).flatMap((item) => item.teamIds));
  if (teamIds.some((id) => taken.has(id))) finish(path, "assigned");

  let groupId = group?.id;
  if (!groupId) {
    const { count } = await supabase.from("battleground_groups").select("id", { count: "exact", head: true }).eq("stage_id", stage.id);
    const created = await supabase
      .from("battleground_groups")
      .insert({ tournament_id: tournament.slug, stage_id: stage.id, name: groupName, sort_order: count ?? 0 })
      .select("id")
      .single();
    if (created.error || !created.data) finish(path, created.error?.code === "23505" ? "duplicate" : "save");
    groupId = created.data.id;
  }

  const already = new Set(group?.teamIds ?? []);
  const fresh = teamIds.filter((id) => !already.has(id));
  if (fresh.length) {
    const { error } = await supabase.from("battleground_group_teams").insert(
      fresh.map((teamId) => ({ group_id: groupId, tournament_id: tournament.slug, team_id: teamId })),
    );
    if (error) finish(path, "save");
  }
  refresh(tournament.slug);
  finish(path);
}

export async function removeTeamFromGroup(formData: FormData) {
  await requireAdmin();
  const slug = String(formData.get("tournamentId") ?? "");
  const tournament = await eventOrRedirect(slug);
  const path = safeReturn(tournament.slug, String(formData.get("returnTo") ?? ""));
  const groupId = String(formData.get("groupId") ?? "");
  const teamId = String(formData.get("teamId") ?? "");
  if (!z.string().uuid().safeParse(groupId).success || !teamId) finish(path, "remove", "removed");
  const board = await loadBattleground(tournament);
  const listed = board.stages.some((stage) => stage.groups.some((group) => group.id === groupId && group.teamIds.includes(teamId)));
  if (!listed) finish(path, "remove", "removed");
  const { error } = await createSupabase().from("battleground_group_teams").delete().eq("group_id", groupId).eq("tournament_id", tournament.slug).eq("team_id", teamId);
  if (error) finish(path, "save", "removed");
  refresh(tournament.slug);
  finish(path, undefined, "removed");
}

export async function createMatchAction(formData: FormData) {
  await requireAdmin();
  const parsed = matchSchema.safeParse({
    tournamentId: formData.get("tournamentId"),
    groupId: formData.get("groupId"),
    matchNumber: formData.get("matchNumber"),
    mapName: String(formData.get("mapName") ?? ""),
    matchDate: String(formData.get("matchDate") ?? ""),
    matchTime: String(formData.get("matchTime") ?? ""),
    roomId: String(formData.get("roomId") ?? ""),
  });
  if (!parsed.success) fail(String(formData.get("tournamentId") ?? ""), "match");
  const tournament = await eventOrRedirect(parsed.data.tournamentId);
  const board = await loadBattleground(tournament);
  const group = board.stages.flatMap((stage) => stage.groups).find((item) => item.id === parsed.data.groupId);
  if (!group) fail(tournament.slug, "match");
  if (group.teamIds.length < 2) fail(tournament.slug, "short");
  if (board.scheduleReady && !parsed.data.matchDate) fail(tournament.slug, "date");
  const { error } = await createSupabase().from("battleground_matches").insert({
    tournament_id: tournament.slug,
    group_id: parsed.data.groupId,
    match_number: parsed.data.matchNumber,
    map_name: parsed.data.mapName || null,
    ...(board.scheduleReady
      ? { match_date: parsed.data.matchDate, match_time: parsed.data.matchTime || null, room_id: parsed.data.roomId || null }
      : {}),
  });
  if (error) fail(tournament.slug, /column .* does not exist/i.test(error.message) ? "columns" : "duplicate");
  refresh(tournament.slug);
}

export async function deleteMatchAction(formData: FormData) {
  await requireAdmin();
  const slug = String(formData.get("tournamentId") ?? "");
  const matchId = String(formData.get("matchId") ?? "");
  await eventOrRedirect(slug);
  const { error } = await createSupabase().from("battleground_matches").delete().eq("id", matchId).eq("tournament_id", slug);
  if (error) fail(slug, "save");
  refresh(slug);
}

export async function saveScoringAction(_state: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const positions = formData.getAll("position");
  const points = formData.getAll("points");
  const parsed = scoringConfigSchema.safeParse({
    pointsPerKill: formData.get("pointsPerKill"),
    rules: positions.map((position, index) => ({ position, points: points[index] })),
  });
  if (!parsed.success) return { error: firstIssue(parsed.error), ok: false };

  const slug = String(formData.get("tournamentId") ?? "");
  const tournament = await findTournament(slug);
  if (!tournament || !isBattlegroundFormat(tournament.format)) return { error: "This event is not a battleground tournament.", ok: false };

  const supabase = createSupabase();
  const settings = await supabase.from("battleground_settings").upsert({ tournament_id: slug, points_per_kill: parsed.data.pointsPerKill });
  if (settings.error) return { error: "The elimination value could not be saved.", ok: false };

  const cleared = await supabase.from("battleground_scoring_rules").delete().eq("tournament_id", slug);
  if (cleared.error) return { error: "The placement table could not be replaced.", ok: false };
  const inserted = await supabase.from("battleground_scoring_rules").insert(
    parsed.data.rules.map((rule) => ({ tournament_id: slug, position: rule.position, points: rule.points })),
  );
  if (inserted.error) return { error: "The placement table could not be saved.", ok: false };

  refresh(slug);
  return { error: "", ok: true };
}

export async function saveMatchResultsAction(_state: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const teamIds = formData.getAll("teamId").map(String);
  const parsed = matchResultSchema.safeParse({
    tournamentId: formData.get("tournamentId"),
    matchId: formData.get("matchId"),
    rows: teamIds.map((teamId, index) => ({
      teamId,
      position: formData.getAll("position")[index],
      kills: formData.getAll("kills")[index],
    })),
  });
  if (!parsed.success) return { error: firstIssue(parsed.error), ok: false };

  const tournament = await findTournament(parsed.data.tournamentId);
  if (!tournament || !isBattlegroundFormat(tournament.format)) return { error: "This event is not a battleground tournament.", ok: false };
  const board = await loadBattleground(tournament);
  if (!board.ready) return { error: "Create the battleground tables in Supabase first.", ok: false };
  if (board.pointsPerKill === null || !board.rules.length) return { error: "Save the scoring table before posting a match.", ok: false };

  const match = board.matches.find((item) => item.id === parsed.data.matchId);
  const group = board.stages.flatMap((stage) => stage.groups).find((item) => item.id === match?.groupId);
  if (!match || !group) return { error: "That match no longer exists.", ok: false };
  const roster = new Set(group.teamIds);
  if (parsed.data.rows.length !== roster.size || parsed.data.rows.some((row) => !roster.has(row.teamId))) {
    return { error: "Enter one finishing position for every team in this lobby.", ok: false };
  }

  const scored = [];
  for (const row of parsed.data.rows) {
    const result = scoreResult(row, board.rules, board.pointsPerKill);
    if (!result) return { error: `Add a scoring rule for position ${row.position}.`, ok: false };
    scored.push(result);
  }

  const supabase = createSupabase();
  const cleared = await supabase.from("battleground_match_results").delete().eq("match_id", match.id);
  if (cleared.error) return { error: "The previous results could not be cleared.", ok: false };
  const inserted = await supabase.from("battleground_match_results").insert(
    scored.map((row) => ({
      tournament_id: tournament.slug,
      match_id: match.id,
      team_id: row.teamId,
      finishing_position: row.position,
      placement_points: row.placementPoints,
      kills: row.kills,
      kill_points: row.killPoints,
      total_points: row.totalPoints,
    })),
  );
  if (inserted.error) return { error: "The match results could not be saved.", ok: false };

  refresh(tournament.slug, match.id);
  return { error: "", ok: true };
}
