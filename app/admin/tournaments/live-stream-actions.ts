"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { requireTournamentManager } from "@/lib/organizers";
import { createSupabase } from "@/lib/supabase/server";
import { getStreamEmbedUrl, liveStreamSchema } from "@/lib/live-streams";
import { findTournament } from "@/lib/tournaments/store";

export type LiveStreamActionState = { error: string; ok: boolean };

export async function saveLiveStreamAction(_state: LiveStreamActionState, formData: FormData): Promise<LiveStreamActionState> {
  await requireTournamentManager(String(formData.get("tournamentId") ?? ""));
  const parsed = liveStreamSchema.safeParse({
    tournamentId: formData.get("tournamentId"),
    matchId: formData.get("matchId") ?? "",
    platform: formData.get("platform"),
    streamUrl: formData.get("streamUrl"),
    isLive: formData.get("isLive") === "on",
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the stream details.", ok: false };
  const { tournamentId, matchId, platform, streamUrl, isLive } = parsed.data;
  const embedUrl = getStreamEmbedUrl(platform, streamUrl);
  if (!embedUrl) return { error: `That URL is not a valid ${platform} stream link.`, ok: false };
  const tournament = await findTournament(tournamentId);
  if (!tournament) return { error: "This tournament no longer exists.", ok: false };

  const supabase = createSupabase();
  const ownerColumn = matchId ? "match_id" : "tournament_id";
  const ownerId = matchId || tournamentId;
  if (matchId) {
    const { data: match, error: matchError } = await supabase.from("battleground_matches").select("id").eq("id", matchId).eq("tournament_id", tournamentId).maybeSingle();
    if (matchError || !match) return { error: "This match does not belong to the selected tournament.", ok: false };
  }

  let existingQuery = supabase.from("live_streams").select("id").eq(ownerColumn, ownerId);
  if (matchId) existingQuery = existingQuery.eq("tournament_id", tournamentId);
  else existingQuery = existingQuery.is("match_id", null);
  const { data: existing, error: lookupError } = await existingQuery.limit(1).maybeSingle();
  if (lookupError) return { error: "Live stream storage is unavailable. Apply the live stream migration and try again.", ok: false };
  const row = {
    tournament_id: tournamentId,
    match_id: matchId || null,
    platform,
    stream_url: streamUrl,
    embed_url: embedUrl,
    is_live: isLive,
  };
  const result = existing
    ? await supabase.from("live_streams").update(row).eq("id", existing.id)
    : await supabase.from("live_streams").insert(row);
  if (result.error) return { error: result.error.code === "23505" ? "Another stream is already live for this page." : "The stream could not be saved.", ok: false };

  revalidateTag("live-streams");
  revalidateTag("battleground");
  revalidatePath(`/tournaments/${tournamentId}`);
  revalidatePath(`/admin/tournaments/${tournamentId}`);
  if (matchId) revalidatePath(`/admin/tournaments/${tournamentId}/battleground/matches/${matchId}`);
  return { error: "", ok: true };
}
