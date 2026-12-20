"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireTournamentManager } from "@/lib/organizers";
import { createSupabase } from "@/lib/supabase/server";
import { registrationMembers } from "@/lib/forms";
import { buildBracket } from "@/lib/tournaments/bracket";
import {
  firstIssue,
  mediaSchema,
  prizesSchema,
  rulesSchema,
  scheduleSchema,
  scoresSchema,
  standingsSchema,
  placementsSchema,
  teamStatuses,
  updatesSchema,
} from "@/lib/tournaments/sections";
import { findTournament, saveTournament } from "@/lib/tournaments/store";
import type { TeamStatus, Tournament } from "@/lib/types";

export type SectionState = { error: string; ok: boolean };

function refresh(slug: string) {
  revalidatePath("/");
  revalidatePath("/tournaments");
  revalidatePath(`/tournaments/${slug}`);
  revalidatePath("/admin");
  revalidatePath("/admin/tournaments");
  revalidatePath(`/admin/tournaments/${slug}`);
  revalidatePath("/admin/registrations");
}

function fail(error: string): SectionState {
  return { error, ok: false };
}

async function registrationForRoster(id: string) {
  const supabase = createSupabase();
  const withMembers = await supabase
    .from("registrations")
    .select("id, tournament_slug, team_name, captain, members, team_logo_url")
    .eq("id", id)
    .maybeSingle();
  if (withMembers.error && (withMembers.error.code === "42703" || /column .* does not exist/i.test(withMembers.error.message ?? ""))) {
    return supabase
      .from("registrations")
      .select("id, tournament_slug, team_name, captain")
      .eq("id", id)
      .maybeSingle();
  }
  return withMembers;
}

export async function saveSectionAction(_state: SectionState, formData: FormData): Promise<SectionState> {
  await requireTournamentManager(String(formData.get("slug") ?? ""));
  const slug = String(formData.get("slug") ?? "");
  const section = String(formData.get("section") ?? "");
  let payload: unknown;
  try {
    payload = JSON.parse(String(formData.get("payload") ?? ""));
  } catch {
    return fail("The form could not be read. Reload the page and try again.");
  }

  const tournament = await findTournament(slug);
  if (!tournament) return fail("This tournament no longer exists.");

  let next: Tournament;
  if (section === "prizes") {
    const parsed = prizesSchema.safeParse(payload);
    if (!parsed.success) return fail(firstIssue(parsed.error));
    next = { ...tournament, prizes: parsed.data };
  } else if (section === "rules") {
    const parsed = rulesSchema.safeParse(payload);
    if (!parsed.success) return fail(firstIssue(parsed.error));
    next = { ...tournament, rules: parsed.data };
  } else if (section === "schedule") {
    const parsed = scheduleSchema.safeParse(payload);
    if (!parsed.success) return fail(firstIssue(parsed.error));
    next = {
      ...tournament,
      groups: parsed.data.map((group) => ({
        name: group.name,
        matches: group.matches.map((match) => ({
          id: match.id,
          label: match.label,
          date: match.date,
          time: match.time,
          map: match.map || undefined,
          roomId: match.roomId || undefined,
          status: match.status,
        })),
      })),
    };
  } else if (section === "standings") {
    const parsed = standingsSchema.safeParse(payload);
    if (!parsed.success) return fail(firstIssue(parsed.error));
    const teams = new Set(tournament.teams.map((team) => team.id));
    if (parsed.data.some((row) => !teams.has(row.teamId))) return fail("A team in the table is no longer a participant. Reload the page.");
    next = { ...tournament, standings: [...parsed.data].sort((a, b) => b.points - a.points || b.wins - a.wins) };
  } else if (section === "placements") {
    const parsed = placementsSchema.safeParse(payload);
    if (!parsed.success) return fail(firstIssue(parsed.error));
    const teams = new Set(tournament.teams.map((team) => team.id));
    const placements = parsed.data.filter((row) => row.teamId);
    if (placements.some((row) => !teams.has(row.teamId))) return fail("A placed team is no longer a participant. Reload the page.");
    next = { ...tournament, placements };
  } else if (section === "scores") {
    const parsed = scoresSchema.safeParse(payload);
    if (!parsed.success) return fail(firstIssue(parsed.error));
    if (!tournament.bracket?.length) return fail("This tournament has no bracket yet.");
    const scores = new Map(parsed.data.map((row) => [row.matchId, row]));
    next = {
      ...tournament,
      bracket: tournament.bracket.map((round) => ({
        ...round,
        matches: round.matches.map((match) => {
          const score = scores.get(match.id);
          if (!score) return match;
          return { ...match, scoreA: score.scoreA || undefined, scoreB: score.scoreB || undefined };
        }),
      })),
    };
  } else if (section === "media") {
    const parsed = mediaSchema.safeParse(payload);
    if (!parsed.success) return fail(firstIssue(parsed.error));
    next = { ...tournament, media: parsed.data.map((item) => ({ ...item, url: item.url || undefined })) };
  } else if (section === "updates") {
    const parsed = updatesSchema.safeParse(payload);
    if (!parsed.success) return fail(firstIssue(parsed.error));
    next = { ...tournament, updates: parsed.data };
  } else {
    return fail("That section cannot be saved.");
  }

  try {
    await saveTournament(next);
  } catch (error) {
    console.error(error);
    return fail("The changes could not be saved.");
  }
  refresh(slug);
  return { error: "", ok: true };
}

function back(formData: FormData, slug: string, error?: string): never {
  const requested = String(formData.get("returnTo") ?? "");
  const base = requested.startsWith("/admin/") ? requested : `/admin/tournaments/${slug}?section=participants`;
  if (!error) redirect(base);
  redirect(`${base}${base.includes("?") ? "&" : "?"}error=${error}`);
}

export async function approveRegistrationAction(formData: FormData) {
  await requireTournamentManager(String(formData.get("slug") ?? ""));
  const slug = String(formData.get("slug") ?? "");
  const registrationId = String(formData.get("registrationId") ?? "");
  const tournament = await findTournament(slug);
  if (!tournament) back(formData, slug, "missing");

  const { data, error } = await registrationForRoster(registrationId);
  if (error || !data || data.tournament_slug !== slug) back(formData, slug, "missing");

  const id = `reg-${data.id}`;
  if (tournament.teams.some((team) => team.id === id)) back(formData, slug);
  const name = String(data.team_name).trim();
  const members = registrationMembers(data as unknown as Record<string, unknown>);
  const logoUrl = "team_logo_url" in data && typeof data.team_logo_url === "string" ? data.team_logo_url : undefined;
  if (tournament.teams.some((team) => team.name.toLowerCase() === name.toLowerCase())) back(formData, slug, "duplicate");
  if (tournament.teams.length >= tournament.teamLimit) back(formData, slug, "full");

  try {
    await saveTournament({
      ...tournament,
      teams: [...tournament.teams, { id, name, captain: String(data.captain), country: "Nepal", status: "confirmed", members, logoUrl }],
    });
  } catch (cause) {
    console.error(cause);
    back(formData, slug, "save");
  }
  refresh(slug);
  back(formData, slug);
}

export async function removeParticipantAction(formData: FormData) {
  await requireTournamentManager(String(formData.get("slug") ?? ""));
  const slug = String(formData.get("slug") ?? "");
  const teamId = String(formData.get("teamId") ?? "");
  const tournament = await findTournament(slug);
  if (!tournament) back(formData, slug, "missing");

  try {
    await saveTournament({
      ...tournament,
      teams: tournament.teams.filter((team) => team.id !== teamId),
      standings: tournament.standings?.filter((row) => row.teamId !== teamId),
    });
  } catch (cause) {
    console.error(cause);
    back(formData, slug, "save");
  }
  refresh(slug);
  const requested = String(formData.get("returnTo") ?? "");
  const base = requested.startsWith("/admin/") ? requested : `/admin/tournaments/${slug}?section=participants`;
  redirect(`${base}${base.includes("?") ? "&" : "?"}removedParticipant=1`);
}

export async function setRegistrationStatusAction(slug: string, registrationId: string, status: TeamStatus) {
  await requireTournamentManager(slug);
  if (!teamStatuses.includes(status)) return { error: "status" };
  const tournament = await findTournament(slug);
  if (!tournament) return { error: "missing" };

  const { data, error } = await registrationForRoster(registrationId);
  if (error || !data || data.tournament_slug !== slug) return { error: "missing" };

  const id = `reg-${data.id}`;
  const existing = tournament.teams.find((team) => team.id === id);
  const members = registrationMembers(data as unknown as Record<string, unknown>);
  const logoUrl = "team_logo_url" in data && typeof data.team_logo_url === "string" ? data.team_logo_url : undefined;
  try {
    if (existing) {
      await saveTournament({
        ...tournament,
        teams: tournament.teams.map((team) => (team.id === id ? { ...team, status, members, ...(logoUrl ? { logoUrl } : {}) } : team)),
      });
    } else if (status !== "pending") {
      const name = String(data.team_name).trim();
      if (tournament.teams.some((team) => team.name.toLowerCase() === name.toLowerCase())) return { error: "duplicate" };
      if (tournament.teams.length >= tournament.teamLimit) return { error: "full" };
      await saveTournament({
        ...tournament,
        teams: [...tournament.teams, { id, name, captain: String(data.captain), country: "Nepal", status, members, logoUrl }],
      });
    }
  } catch (cause) {
    console.error(cause);
    return { error: "save" };
  }
  refresh(slug);
  return { error: "" };
}

export async function setParticipantStatusAction(slug: string, teamId: string, status: TeamStatus) {
  await requireTournamentManager(slug);
  if (!teamStatuses.includes(status)) return;
  const tournament = await findTournament(slug);
  if (!tournament) return;
  await saveTournament({
    ...tournament,
    teams: tournament.teams.map((team) => (team.id === teamId ? { ...team, status } : team)),
  });
  refresh(slug);
}

export async function fillBracketAction(formData: FormData) {
  await requireTournamentManager(String(formData.get("slug") ?? ""));
  const slug = String(formData.get("slug") ?? "");
  const tournament = await findTournament(slug);
  if (!tournament) redirect("/admin/tournaments");

  const names = tournament.teams.filter((team) => team.status !== "disqualified").map((team) => team.name);
  try {
    await saveTournament({ ...tournament, bracket: buildBracket(tournament.teamLimit, names, tournament.slug) });
  } catch (cause) {
    console.error(cause);
    redirect(`/admin/tournaments/${slug}?section=results&error=save`);
  }
  refresh(slug);
  redirect(`/admin/tournaments/${slug}?section=results&saved=bracket`);
}
