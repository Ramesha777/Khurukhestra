"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { tidyLabel, unverifiedTeamIds } from "@/lib/battleground/assign-group";
import { firstIssue, groupSchema, matchResultSchema, matchSchema, rosterSchema, scoringConfigSchema, stageSchema } from "@/lib/battleground/schema";
import { qualifyGroup } from "@/lib/battleground/advance";
import { aggregateStandings, flattenMatches, scoreResult } from "@/lib/battleground/score";
import { isBattlegroundFormat } from "@/lib/labels";
import { createSupabase } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/admin-auth";
import { requireTournamentManager } from "@/lib/organizers";
import { loadBattleground } from "@/lib/battleground/queries";
import { z } from "zod";

export type ActionState = { error: string; ok: boolean };

function refresh(slug: string, matchId?: string) {
  revalidateTag("battleground");
  revalidatePath(`/tournaments/${slug}`);
  revalidatePath(`/admin/tournaments/${slug}`);
  revalidatePath(`/admin/tournaments/${slug}/battleground`);
  revalidatePath(`/admin/tournaments/${slug}/battleground/scoring`);
  revalidatePath(`/admin/tournaments/${slug}/battleground/standings`);
  if (matchId) revalidatePath(`/admin/tournaments/${slug}/battleground/matches/${matchId}`);
}

async function eventOrRedirect(slug: string) {
  const { tournament } = await requireTournamentManager(slug);
  if (!isBattlegroundFormat(tournament.format)) redirect("/admin/tournaments");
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
  params.delete("deletedMatch");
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
  const parsed = stageSchema.safeParse({ tournamentId: formData.get("tournamentId"), name: tidyLabel(String(formData.get("name") ?? "")) });
  if (!parsed.success) fail(String(formData.get("tournamentId") ?? ""), "stage");
  const tournament = await eventOrRedirect(parsed.data.tournamentId);
  const board = await loadBattleground(tournament);
  if (board.stages.some((stage) => tidyLabel(stage.name).toLowerCase() === parsed.data.name.toLowerCase())) fail(tournament.slug, "duplicate");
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
    name: tidyLabel(String(formData.get("name") ?? "")),
  });
  if (!parsed.success) fail(String(formData.get("tournamentId") ?? ""), "group");
  const tournament = await eventOrRedirect(parsed.data.tournamentId);
  const board = await loadBattleground(tournament);
  const stage = board.stages.find((item) => item.id === parsed.data.stageId);
  if (stage?.groups.some((group) => tidyLabel(group.name).toLowerCase() === parsed.data.name.toLowerCase())) fail(tournament.slug, "duplicate");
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
  const taken = new Set(board.stages.filter((item) => item.id === stage.id).flatMap((item) => item.groups).filter((item) => item.id !== group.id).flatMap((item) => item.teamIds));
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
  const groupIdRaw = String(formData.get("groupId") ?? "");
  const useExisting = z.string().uuid().safeParse(groupIdRaw).success;
  if (unverifiedTeamIds(tournament, teamIds).length) finish(path, "unverified");
  if (useExisting && teamIds.length < 1) finish(path, "few");

  const board = await loadBattleground(tournament);
  if (!board.ready) finish(path, "save");

  const stageIdRaw = String(formData.get("stageId") ?? "");
  const stageIdGiven = z.string().uuid().safeParse(stageIdRaw).success ? stageIdRaw : "";
  const stageName = tidyLabel(String(formData.get("stageName") ?? ""));
  const groupName = tidyLabel(String(formData.get("groupName") ?? ""));
  const supabase = createSupabase();

  let stage = useExisting
    ? board.stages.find((item) => item.groups.some((group) => group.id === groupIdRaw))
    : stageIdGiven
      ? board.stages.find((item) => item.id === stageIdGiven)
      : board.stages.find((item) => tidyLabel(item.name).toLowerCase() === stageName.toLowerCase());
  if (useExisting && !stage) finish(path, "group");
  if (!useExisting && stageIdGiven && !stage) finish(path, "stage");
  if (!useExisting && !stage && stageName.length < 2) finish(path, "stage");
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

  const group = useExisting
    ? stage.groups.find((item) => item.id === groupIdRaw)
    : stage.groups.find((item) => tidyLabel(item.name).toLowerCase() === groupName.toLowerCase());
  if (useExisting && !group) finish(path, "group");

  const taken = new Set(board.stages.filter((item) => item.id === stage.id).flatMap((item) => item.groups).filter((item) => item.id !== group?.id).flatMap((item) => item.teamIds));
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

export async function moveTeamToGroup(formData: FormData) {
  await requireAdmin();
  const slug = String(formData.get("tournamentId") ?? "");
  const tournament = await eventOrRedirect(slug);
  const path = safeReturn(tournament.slug, String(formData.get("returnTo") ?? ""));
  const fromGroupId = String(formData.get("fromGroupId") ?? "");
  const toGroupId = String(formData.get("toGroupId") ?? "");
  const teamId = String(formData.get("teamId") ?? "");
  if (!z.string().uuid().safeParse(fromGroupId).success || !z.string().uuid().safeParse(toGroupId).success || !teamId) finish(path, "group");
  if (fromGroupId === toGroupId) finish(path);

  const board = await loadBattleground(tournament);
  const fromStage = board.stages.find((stage) => stage.groups.some((group) => group.id === fromGroupId));
  const toStage = board.stages.find((stage) => stage.groups.some((group) => group.id === toGroupId));
  const fromGroup = fromStage?.groups.find((group) => group.id === fromGroupId);
  const toGroup = toStage?.groups.find((group) => group.id === toGroupId);
  if (!fromStage || !toStage || !fromGroup || !toGroup) finish(path, "group");
  if (!fromGroup.teamIds.includes(teamId)) finish(path, "remove", "removed");
  const taken = new Set(toStage.groups.filter((group) => group.id !== toGroup.id && group.id !== fromGroup.id).flatMap((group) => group.teamIds));
  if (taken.has(teamId)) finish(path, "assigned");

  const supabase = createSupabase();
  const removed = await supabase.from("battleground_group_teams").delete().eq("group_id", fromGroupId).eq("tournament_id", tournament.slug).eq("team_id", teamId);
  if (removed.error) finish(path, "save");
  if (!toGroup.teamIds.includes(teamId)) {
    const inserted = await supabase.from("battleground_group_teams").insert({ group_id: toGroupId, tournament_id: tournament.slug, team_id: teamId });
    if (inserted.error) {
      await supabase.from("battleground_group_teams").insert({ group_id: fromGroupId, tournament_id: tournament.slug, team_id: teamId });
      finish(path, "save");
    }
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

export async function saveGroupScheduleAction(_state: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const slug = String(formData.get("tournamentId") ?? "");
  const groupId = String(formData.get("groupId") ?? "");
  const tournament = await eventOrRedirect(slug);
  if (!tournament || !isBattlegroundFormat(tournament.format)) return { error: "This event is not a battleground tournament.", ok: false };
  if (!z.string().uuid().safeParse(groupId).success) return { error: "Choose a group made on Participants.", ok: false };

  const ids = formData.getAll("matchId").map(String);
  const numbers = formData.getAll("matchNumber");
  const dates = formData.getAll("matchDate").map(String);
  const times = formData.getAll("matchTime").map(String);
  const maps = formData.getAll("mapName").map(String);
  const rooms = formData.getAll("roomId").map(String);
  if (!ids.length) return { error: "Add at least one match for this group.", ok: false };
  if (new Set([ids.length, numbers.length, dates.length, times.length, maps.length, rooms.length]).size > 1) {
    return { error: "Each match needs a number, date, and time.", ok: false };
  }

  const board = await loadBattleground(tournament);
  if (!board.ready) return { error: "Create the battleground tables in Supabase first.", ok: false };
  const group = board.stages.flatMap((stage) => stage.groups).find((item) => item.id === groupId);
  if (!group) return { error: "That group is no longer on Participants.", ok: false };
  if (group.teamIds.length < 2) return { error: "Put at least two teams in this group on Participants before scheduling it.", ok: false };

  const rows = [];
  for (let index = 0; index < ids.length; index += 1) {
    const parsed = matchSchema.safeParse({
      tournamentId: slug,
      groupId,
      matchNumber: numbers[index],
      mapName: maps[index],
      matchDate: dates[index],
      matchTime: times[index],
      roomId: rooms[index],
    });
    if (!parsed.success) return { error: firstIssue(parsed.error), ok: false };
    if (board.scheduleReady && !parsed.data.matchDate) return { error: "Choose a date for every match.", ok: false };
    rows.push({ id: ids[index], ...parsed.data });
  }
  if (new Set(rows.map((row) => row.matchNumber)).size !== rows.length) return { error: "Each match in this group needs its own number.", ok: false };

  const existing = board.matches.filter((match) => match.groupId === groupId);
  const kept = new Set(rows.map((row) => row.id).filter((id) => existing.some((match) => match.id === id)));
  for (const match of existing) {
    if (kept.has(match.id)) continue;
    if (match.results.length) return { error: "A match that already has scores stays on the schedule.", ok: false };
    const removed = await createSupabase().from("battleground_matches").delete().eq("id", match.id).eq("tournament_id", slug);
    if (removed.error) return { error: "A removed match could not be cleared.", ok: false };
  }

  for (const [index, row] of rows.entries()) {
    if (!kept.has(row.id)) continue;
    const parked = await createSupabase().from("battleground_matches").update({ match_number: 9000 + index }).eq("id", row.id).eq("group_id", groupId).eq("tournament_id", slug);
    if (parked.error) return { error: "That match number is already used in this group.", ok: false };
  }

  for (const row of rows) {
    const payload = {
      match_number: row.matchNumber,
      map_name: row.mapName || null,
      ...(board.scheduleReady ? { match_date: row.matchDate, match_time: row.matchTime || null, room_id: row.roomId || null } : {}),
    };
    const saved = kept.has(row.id)
      ? await createSupabase().from("battleground_matches").update(payload).eq("id", row.id).eq("group_id", groupId).eq("tournament_id", slug)
      : await createSupabase().from("battleground_matches").insert({ ...payload, tournament_id: slug, group_id: groupId });
    if (saved.error) {
      const missing = /column .* does not exist/i.test(saved.error.message);
      return { error: missing ? "Run the match schedule SQL, then save these times again." : "That match number is already used in this group.", ok: false };
    }
  }

  refresh(slug);
  return { error: "", ok: true };
}

export async function deleteMatchAction(formData: FormData) {
  await requireAdmin();
  const slug = String(formData.get("tournamentId") ?? "");
  const matchId = String(formData.get("matchId") ?? "");
  await eventOrRedirect(slug);
  const { error } = await createSupabase().from("battleground_matches").delete().eq("id", matchId).eq("tournament_id", slug);
  if (error) fail(slug, "save");
  refresh(slug);
  const returnTo = safeReturn(slug, String(formData.get("returnTo") ?? ""));
  redirect(`${returnTo}${returnTo.includes("?") ? "&" : "?"}deletedMatch=1`);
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
  const tournament = await eventOrRedirect(slug);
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
  const playerTeamIds = formData.getAll("playerTeamId").map(String);
  const playerNames = formData.getAll("playerName").map(String);
  const playerIds = formData.getAll("playerGameId").map(String);
  const playerKills = formData.getAll("playerKills");
  if (new Set([playerTeamIds.length, playerNames.length, playerIds.length, playerKills.length]).size > 1) {
    return { error: "Each player needs a kill count.", ok: false };
  }
  const players = playerTeamIds.map((teamId, index) => ({
    teamId,
    name: playerNames[index],
    playerId: playerIds[index],
    kills: playerKills[index],
  }));
  const parsedPlayers = z.array(z.object({
    teamId: z.string().min(1),
    name: z.string().trim().min(1).max(80),
    playerId: z.string().trim().max(40),
    kills: z.coerce.number().int().min(0),
  })).safeParse(players);
  if (!parsedPlayers.success) return { error: firstIssue(parsedPlayers.error), ok: false };
  const parsed = matchResultSchema.safeParse({
    tournamentId: formData.get("tournamentId"),
    matchId: formData.get("matchId"),
    rows: teamIds.map((teamId, index) => {
      const rosterKills = parsedPlayers.data.filter((player) => player.teamId === teamId);
      const kills = rosterKills.length ? rosterKills.reduce((sum, player) => sum + player.kills, 0) : formData.getAll("kills")[index];
      return { teamId, position: formData.getAll("position")[index], kills };
    }),
  });
  if (!parsed.success) return { error: firstIssue(parsed.error), ok: false };

  const tournament = await eventOrRedirect(parsed.data.tournamentId);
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
    const roster = tournament.teams.find((team) => team.id === row.teamId)?.members?.filter((member) => member.name || member.playerId) ?? [];
    const entered = parsedPlayers.data.filter((player) => player.teamId === row.teamId);
    if (roster.length && entered.length !== roster.length) return { error: "Enter a kill count for every player on the roster.", ok: false };
    const result = scoreResult(row, board.rules, board.pointsPerKill);
    if (!result) return { error: `Add a scoring rule for position ${row.position}.`, ok: false };
    scored.push(result);
  }
  if (parsedPlayers.data.length) {
    const probe = await createSupabase().from("battleground_player_kills").select("id").limit(1);
    if (probe.error && (probe.error.code === "PGRST205" || /could not find the table|schema cache/i.test(probe.error.message ?? ""))) {
      return { error: "Apply the player kills migration in Supabase before saving individual kills.", ok: false };
    }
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
  const clearedPlayers = await supabase.from("battleground_player_kills").delete().eq("match_id", match.id);
  if (clearedPlayers.error && clearedPlayers.error.code !== "PGRST205" && !/could not find the table|schema cache/i.test(clearedPlayers.error.message ?? "")) {
    return { error: "The player kills could not be saved.", ok: false };
  }
  if (parsedPlayers.data.length && !clearedPlayers.error) {
    const savedPlayers = await supabase.from("battleground_player_kills").insert(
      parsedPlayers.data.map((player) => ({
        tournament_id: tournament.slug,
        match_id: match.id,
        team_id: player.teamId,
        member_index: parsedPlayers.data.filter((item) => item.teamId === player.teamId).indexOf(player),
        player_name: player.name,
        player_game_id: player.playerId,
        kills: player.kills,
      })),
    );
    if (savedPlayers.error) return { error: "The player kills could not be saved.", ok: false };
  }

  refresh(tournament.slug, match.id);
  return { error: "", ok: true };
}

export type AdvanceState = {
  error: string;
  ok: boolean;
  ties: { groupId: string; groupName: string; slots: number; teams: { teamId: string; teamName: string; totalPoints: number; kills: number }[] }[];
};

export async function advanceRoundAction(_state: AdvanceState, formData: FormData): Promise<AdvanceState> {
  await requireAdmin();
  const slug = String(formData.get("tournamentId") ?? "");
  const tournament = await eventOrRedirect(slug);
  if (!tournament || !isBattlegroundFormat(tournament.format)) return { error: "This event is not a battleground tournament.", ok: false, ties: [] };
  const stageId = String(formData.get("stageId") ?? "");
  const count = Number(formData.get("count"));
  const nextStageName = String(formData.get("nextStageName") ?? "").trim();
  const nextGroupName = String(formData.get("nextGroupName") ?? "").trim();
  if (!z.string().uuid().safeParse(stageId).success) return { error: "Choose the stage that has finished.", ok: false, ties: [] };
  if (!Number.isInteger(count) || count < 1) return { error: "Enter how many teams move on from each group.", ok: false, ties: [] };
  if (nextStageName.length < 2 || nextGroupName.length < 2) return { error: "Name the next stage and its group.", ok: false, ties: [] };

  const board = await loadBattleground(tournament);
  if (!board.ready) return { error: "Create the battleground tables in Supabase first.", ok: false, ties: [] };
  const stage = board.stages.find((item) => item.id === stageId);
  if (!stage || !stage.groups.length) return { error: "That stage has no groups.", ok: false, ties: [] };
  const nextStage = board.stages.find((item) => item.name.toLowerCase() === nextStageName.toLowerCase());
  if (nextStage?.id === stage.id) return { error: "The next round needs its own stage name.", ok: false, ties: [] };
  const existingGroup = nextStage?.groups.find((group) => group.name.toLowerCase() === nextGroupName.toLowerCase());
  if (existingGroup?.teamIds.length) return { error: "That next group already has teams. Choose another group name.", ok: false, ties: [] };

  const picks = new Map<string, string[]>();
  for (const value of formData.getAll("pick").map(String)) {
    const split = value.indexOf("|");
    if (split < 1) continue;
    const groupId = value.slice(0, split);
    const teamId = value.slice(split + 1);
    const list = picks.get(groupId) ?? [];
    list.push(teamId);
    picks.set(groupId, list);
  }

  const ties: AdvanceState["ties"] = [];
  const qualified: string[] = [];
  for (const group of stage.groups) {
    const matches = board.matches.filter((match) => match.groupId === group.id);
    if (!matches.length || matches.some((match) => !match.results.length)) {
      return { error: `Post every match in ${group.name} before moving teams on.`, ok: false, ties: [] };
    }
    if (group.teamIds.length < count) return { error: `${group.name} has fewer than ${count} teams.`, ok: false, ties: [] };
    const decision = qualifyGroup(aggregateStandings(flattenMatches(matches)), count, picks.get(group.id) ?? []);
    if ("tie" in decision) {
      ties.push({ groupId: group.id, groupName: group.name, slots: decision.tie.slots, teams: decision.tie.tied });
      continue;
    }
    qualified.push(...decision.teams.map((team) => team.teamId));
  }
  if (ties.length) return { error: "A qualifying place is tied. Choose who moves on from the teams listed below.", ok: false, ties };

  const supabase = createSupabase();
  let nextStageId = nextStage?.id;
  if (!nextStageId) {
    const { count: stageCount } = await supabase.from("battleground_stages").select("id", { count: "exact", head: true }).eq("tournament_id", slug);
    const created = await supabase.from("battleground_stages").insert({ tournament_id: slug, name: nextStageName, sort_order: stageCount ?? 0 }).select("id").single();
    if (created.error || !created.data) return { error: "The next stage could not be created.", ok: false, ties: [] };
    nextStageId = created.data.id;
  }
  let nextGroupId = existingGroup?.id;
  if (!nextGroupId) {
    const { count: groupCount } = await supabase.from("battleground_groups").select("id", { count: "exact", head: true }).eq("stage_id", nextStageId);
    const created = await supabase.from("battleground_groups").insert({ tournament_id: slug, stage_id: nextStageId, name: nextGroupName, sort_order: groupCount ?? 0 }).select("id").single();
    if (created.error || !created.data) return { error: "The next group could not be created.", ok: false, ties: [] };
    nextGroupId = created.data.id;
  }
  const inserted = await supabase.from("battleground_group_teams").insert(
    qualified.map((teamId) => ({ group_id: nextGroupId, tournament_id: slug, team_id: teamId })),
  );
  if (inserted.error) return { error: "The qualifying teams could not be placed.", ok: false, ties: [] };
  refresh(slug);
  return { error: "", ok: true, ties: [] };
}

export async function publishMvpAction(_state: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const slug = String(formData.get("tournamentId") ?? "");
  const tournament = await eventOrRedirect(slug);
  if (!tournament || !isBattlegroundFormat(tournament.format)) return { error: "This event is not a battleground tournament.", ok: false };
  const publish = formData.get("publishMvp") === "on";
  const supabase = createSupabase();
  const current = await supabase.from("battleground_settings").select("points_per_kill").eq("tournament_id", slug).maybeSingle();
  if (current.error || !current.data) return { error: "Save the scoring table before publishing MVP totals.", ok: false };
  const updated = await supabase.from("battleground_settings").update({ publish_mvp: publish }).eq("tournament_id", slug);
  if (updated.error && (updated.error.code === "42703" || /column .* does not exist/i.test(updated.error.message ?? ""))) {
    return { error: "Apply the player kills migration in Supabase before publishing MVP totals.", ok: false };
  }
  if (updated.error) return { error: "The MVP choice could not be saved.", ok: false };
  refresh(slug);
  return { error: "", ok: true };
}
