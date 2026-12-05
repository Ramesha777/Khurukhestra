import { createSupabase } from "@/lib/supabase/server";
import { mapLiveStream, type LiveStream } from "@/lib/live-streams";

const columns = "id, tournament_id, match_id, platform, stream_url, embed_url, is_live";

export async function findTournamentStream(tournamentId: string, includeOffline = false): Promise<LiveStream | null> {
  let query = createSupabase().from("live_streams").select(columns).eq("tournament_id", tournamentId).is("match_id", null).limit(1);
  if (!includeOffline) query = query.eq("is_live", true);
  const { data, error } = await query.maybeSingle();
  if (error) throw new Error(error.message);
  return data ? mapLiveStream(data) : null;
}

export async function findMatchStream(tournamentId: string, matchId: string, includeOffline = false): Promise<LiveStream | null> {
  let query = createSupabase().from("live_streams").select(columns).eq("tournament_id", tournamentId).eq("match_id", matchId).limit(1);
  if (!includeOffline) query = query.eq("is_live", true);
  const { data, error } = await query.maybeSingle();
  if (error) throw new Error(error.message);
  return data ? mapLiveStream(data) : null;
}

export async function liveStreamsByMatch(tournamentId: string, matchIds: string[]) {
  if (!matchIds.length) return new Map<string, LiveStream>();
  const { data, error } = await createSupabase().from("live_streams").select(columns).eq("tournament_id", tournamentId).in("match_id", matchIds).eq("is_live", true);
  if (error) throw new Error(error.message);
  return new Map((data ?? []).map((row) => [row.match_id, mapLiveStream(row)]));
}
