import { createSupabase } from "@/lib/supabase/server";
import { deleteR2Keys, r2KeyFromUrl } from "@/lib/r2";
import type { Tournament } from "@/lib/types";

function payloadUrls(payload: unknown) {
  if (!payload || typeof payload !== "object") return [] as string[];
  const tournament = payload as Partial<Tournament>;
  return [
    typeof tournament.bannerUrl === "string" ? tournament.bannerUrl : "",
    ...(tournament.sponsors ?? []).map((sponsor) => sponsor.logoUrl ?? ""),
    ...(tournament.media ?? []).map((item) => item.url ?? ""),
    ...(tournament.teams ?? []).map((team) => team.logoUrl ?? ""),
  ];
}

function keysFromUrls(urls: string[]) {
  return urls.map(r2KeyFromUrl).filter(Boolean);
}

async function registrationAssets(slug: string) {
  const supabase = createSupabase();
  const full = await supabase
    .from("registrations")
    .select("team_logo_url, payment_screenshot_key")
    .eq("tournament_slug", slug);
  if (!full.error) {
    return {
      logoUrls: (full.data ?? []).flatMap((row) => typeof row.team_logo_url === "string" ? [row.team_logo_url] : []),
      proofKeys: (full.data ?? []).flatMap((row) => typeof row.payment_screenshot_key === "string" && row.payment_screenshot_key ? [row.payment_screenshot_key] : []),
    };
  }
  if (!/team_logo_url|payment_screenshot_key|column/i.test(full.error.message)) console.error(full.error);
  return { logoUrls: [] as string[], proofKeys: [] as string[] };
}

async function keysUsedElsewhere(slug: string) {
  const supabase = createSupabase();
  const [{ data: tournaments }, registrations] = await Promise.all([
    supabase.from("tournaments").select("slug, payload").neq("slug", slug),
    supabase.from("registrations").select("tournament_slug, team_logo_url").neq("tournament_slug", slug),
  ]);
  const used = new Set<string>();
  for (const row of tournaments ?? []) {
    if (row.slug === "_catalog") continue;
    for (const key of keysFromUrls(payloadUrls(row.payload))) used.add(key);
  }
  if (registrations.error && !/team_logo_url|column/i.test(registrations.error.message)) console.error(registrations.error);
  for (const row of registrations.data ?? []) {
    if (typeof row.team_logo_url !== "string") continue;
    const key = r2KeyFromUrl(row.team_logo_url);
    if (key) used.add(key);
  }
  return used;
}

export async function removeTournamentStorage(slug: string, tournament: Tournament) {
  const supabase = createSupabase();
  const assets = await registrationAssets(slug);
  const candidateKeys = keysFromUrls([...payloadUrls(tournament), ...assets.logoUrls]);
  const used = await keysUsedElsewhere(slug);
  const unused = candidateKeys.filter((key) => !used.has(key));

  const deleted = await supabase.from("registrations").delete().eq("tournament_slug", slug);
  if (deleted.error) console.error(deleted.error);

  const removable = deleted.error ? unused.filter((key) => key.startsWith("tournaments/")) : unused;
  await deleteR2Keys(removable);

  if (!deleted.error && assets.proofKeys.length) {
    const removed = await supabase.storage.from("registration-proofs").remove(assets.proofKeys);
    if (removed.error) console.error(removed.error);
  }
}
