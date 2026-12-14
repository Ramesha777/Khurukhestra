import { revalidateTag, unstable_cache } from "next/cache";
import { cache } from "react";
import { tournaments as seedTournaments } from "@/lib/data/tournaments";
import { createSupabase } from "@/lib/supabase/server";
import { withRegistrationStatus } from "@/lib/tournaments/status";
import type { Tournament } from "@/lib/types";

const markerSlug = "_catalog";

type TournamentRow = { slug: string; payload: unknown; owner_id?: string | null };

function asTournament(value: unknown): Tournament | null {
  if (!value || typeof value !== "object") return null;
  const tournament = value as Tournament;
  if (!tournament.slug || !tournament.title || !tournament.game) return null;
  delete tournament.ownerId;
  return tournament;
}

function attachOwner(tournament: Tournament, ownerId: unknown) {
  if (typeof ownerId === "string" && ownerId) tournament.ownerId = ownerId;
  return tournament;
}

function tableMissing(error: { code?: string; message?: string }) {
  return error.code === "PGRST205" || /could not find the table|schema cache/i.test(error.message ?? "");
}

function ownerColumnMissing(error: { code?: string; message?: string }) {
  return error.code === "42703" || /column .* does not exist/i.test(error.message ?? "");
}

async function readRowsUncached() {
  const withOwner = await createSupabase().from("tournaments").select("slug, payload, owner_id");
  if (withOwner.error && ownerColumnMissing(withOwner.error)) {
    const plain = await createSupabase().from("tournaments").select("slug, payload");
    if (plain.error) {
      if (tableMissing(plain.error)) return { ready: false as const, ownersReady: false, rows: [] as TournamentRow[] };
      throw new Error(plain.error.message);
    }
    return { ready: true as const, ownersReady: false, rows: plain.data ?? [] };
  }
  if (withOwner.error) {
    if (tableMissing(withOwner.error)) return { ready: false as const, ownersReady: false, rows: [] as TournamentRow[] };
    throw new Error(withOwner.error.message);
  }
  return { ready: true as const, ownersReady: true, rows: withOwner.data ?? [] };
}

const readRows = cache(() => unstable_cache(readRowsUncached, ["tournament-rows"], { revalidate: 30, tags: ["tournaments"] })());

async function readOneUncached(slug: string) {
  const withOwner = await createSupabase().from("tournaments").select("payload, owner_id").eq("slug", slug).maybeSingle();
  if (withOwner.error && ownerColumnMissing(withOwner.error)) {
    const plain = await createSupabase().from("tournaments").select("payload").eq("slug", slug).maybeSingle();
    if (plain.error) {
      if (tableMissing(plain.error)) return { ready: false as const, payload: null, ownerId: null as string | null };
      throw new Error(plain.error.message);
    }
    return { ready: true as const, payload: plain.data?.payload ?? null, ownerId: null as string | null };
  }
  if (withOwner.error) {
    if (tableMissing(withOwner.error)) return { ready: false as const, payload: null, ownerId: null as string | null };
    throw new Error(withOwner.error.message);
  }
  return { ready: true as const, payload: withOwner.data?.payload ?? null, ownerId: withOwner.data?.owner_id ?? null };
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

function visibleTournaments(rows: TournamentRow[]) {
  return rows
    .filter((row) => row.slug !== markerSlug)
    .map((row) => {
      const tournament = asTournament(row.payload);
      return tournament ? withRegistrationStatus(attachOwner(tournament, row.owner_id)) : null;
    })
    .filter((tournament): tournament is Tournament => Boolean(tournament))
    .sort((a, b) => a.startDate.localeCompare(b.startDate) || a.title.localeCompare(b.title));
}

export async function ownersColumnReady() {
  const current = await ensureCatalog();
  return current.ownersReady;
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
  if (found) return withRegistrationStatus(attachOwner(found, row.ownerId));
  const current = await ensureCatalog();
  if (!current.ready) return seedTournaments.filter((tournament) => tournament.slug === slug).map((tournament) => withRegistrationStatus(tournament))[0];
  return visibleTournaments(current.rows).find((tournament) => tournament.slug === slug);
});

export async function saveTournament(tournament: Tournament, options?: { ownerId?: string }) {
  const current = await readRows();
  if (!current.ready) throw new Error("The tournaments table is not set up.");

  const { ownerId: _ownerId, ...payload } = tournament;
  const row: { slug: string; payload: typeof payload; updated_at: string; owner_id?: string } = {
    slug: tournament.slug,
    payload,
    updated_at: new Date().toISOString(),
  };
  if (options && "ownerId" in options && options.ownerId) row.owner_id = options.ownerId;
  const { error } = await createSupabase().from("tournaments").upsert(row);
  if (error) {
    if (ownerColumnMissing(error)) throw new Error("Apply the organizer migration in Supabase before assigning an organiser.");
    throw new Error(error.message);
  }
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
