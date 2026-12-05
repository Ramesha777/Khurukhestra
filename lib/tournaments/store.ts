import { revalidateTag, unstable_cache } from "next/cache";
import { cache } from "react";
import { tournaments as seedTournaments } from "@/lib/data/tournaments";
import { createSupabase } from "@/lib/supabase/server";
import { withRegistrationStatus } from "@/lib/tournaments/status";
import type { Tournament } from "@/lib/types";

const markerSlug = "_catalog";

function asTournament(value: unknown): Tournament | null {
  if (!value || typeof value !== "object") return null;
  const tournament = value as Tournament;
  if (!tournament.slug || !tournament.title || !tournament.game) return null;
  return tournament;
}

function tableMissing(error: { code?: string; message?: string }) {
  return error.code === "PGRST205" || /could not find the table|schema cache/i.test(error.message ?? "");
}

async function readRowsUncached() {
  const { data, error } = await createSupabase().from("tournaments").select("slug, payload");
  if (error) {
    if (tableMissing(error)) return { ready: false as const, rows: [] as { slug: string; payload: unknown }[] };
    throw new Error(error.message);
  }
  return { ready: true as const, rows: data ?? [] };
}

const readRows = cache(() => unstable_cache(readRowsUncached, ["tournament-rows"], { revalidate: 30, tags: ["tournaments"] })());

async function readOneUncached(slug: string) {
  const { data, error } = await createSupabase().from("tournaments").select("payload").eq("slug", slug).maybeSingle();
  if (error) {
    if (tableMissing(error)) return { ready: false as const, payload: null };
    throw new Error(error.message);
  }
  return { ready: true as const, payload: data?.payload ?? null };
}

function readOne(slug: string) {
  return unstable_cache(() => readOneUncached(slug), ["tournament-one", slug], { revalidate: 30, tags: ["tournaments"] })();
}

const ensureCatalog = cache(async function ensureCatalog() {
  const current = await readRows();
  if (!current.ready || current.rows.some((row) => row.slug === markerSlug)) return current;

  const existing = new Set(current.rows.map((row) => row.slug));
  const missing = seedTournaments.filter((tournament) => !existing.has(tournament.slug));
  const { error } = await createSupabase()
    .from("tournaments")
    .upsert(
      [
        ...missing.map((tournament) => ({ slug: tournament.slug, payload: tournament })),
        { slug: markerSlug, payload: { seeded: true } },
      ],
      { onConflict: "slug", ignoreDuplicates: true },
    );
  if (error) throw new Error(error.message);
  revalidateTag("tournaments");
  return readRowsUncached();
});

function visibleTournaments(rows: { slug: string; payload: unknown }[]) {
  return rows
    .filter((row) => row.slug !== markerSlug)
    .map((row) => asTournament(row.payload))
    .filter((tournament): tournament is Tournament => Boolean(tournament))
    .map((tournament) => withRegistrationStatus(tournament))
    .sort((a, b) => a.startDate.localeCompare(b.startDate) || a.title.localeCompare(b.title));
}

export const tournamentsReady = cache(() =>
  unstable_cache(
    async () => {
      const { error } = await createSupabase().from("tournaments").select("slug").limit(1);
      if (!error) return true;
      if (tableMissing(error)) return false;
      throw new Error(error.message);
    },
    ["tournaments-ready"],
    { revalidate: 60, tags: ["tournaments"] },
  )(),
);

export const listTournaments = cache(async function listTournaments() {
  const current = await ensureCatalog();
  if (!current.ready) return seedTournaments.map((tournament) => withRegistrationStatus(tournament));
  return visibleTournaments(current.rows);
});

export const findTournament = cache(async function findTournament(slug: string) {
  const row = await readOne(slug);
  if (!row.ready) return seedTournaments.filter((tournament) => tournament.slug === slug).map((tournament) => withRegistrationStatus(tournament))[0];
  const found = asTournament(row.payload);
  if (found) return withRegistrationStatus(found);
  const current = await ensureCatalog();
  if (!current.ready) return seedTournaments.filter((tournament) => tournament.slug === slug).map((tournament) => withRegistrationStatus(tournament))[0];
  return visibleTournaments(current.rows).find((tournament) => tournament.slug === slug);
});

export async function saveTournament(tournament: Tournament) {
  const current = await readRows();
  if (!current.ready) throw new Error("The tournaments table is not set up.");

  const { error } = await createSupabase().from("tournaments").upsert({
    slug: tournament.slug,
    payload: tournament,
    updated_at: new Date().toISOString(),
  });
  if (error) throw new Error(error.message);
  revalidateTag("tournaments");
}

export async function removeTournament(slug: string) {
  if (slug === markerSlug) return;
  const current = await readRows();
  if (!current.ready) throw new Error("The tournaments table is not set up.");

  const { error } = await createSupabase().from("tournaments").delete().eq("slug", slug);
  if (error) throw new Error(error.message);
  revalidateTag("tournaments");
}
