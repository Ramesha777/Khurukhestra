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

async function readRows() {
  const { data, error } = await createSupabase().from("tournaments").select("slug, payload");
  if (error) {
    if (tableMissing(error)) return { ready: false as const, rows: [] };
    throw new Error(error.message);
  }
  return { ready: true as const, rows: data ?? [] };
}

async function ensureCatalog() {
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
  return readRows();
}

function visibleTournaments(rows: { slug: string; payload: unknown }[]) {
  return rows
    .filter((row) => row.slug !== markerSlug)
    .map((row) => asTournament(row.payload))
    .filter((tournament): tournament is Tournament => Boolean(tournament))
    .map((tournament) => withRegistrationStatus(tournament))
    .sort((a, b) => a.startDate.localeCompare(b.startDate) || a.title.localeCompare(b.title));
}

export async function tournamentsReady() {
  const current = await readRows();
  return current.ready;
}

export async function listTournaments() {
  const current = await ensureCatalog();
  if (!current.ready) return seedTournaments.map((tournament) => withRegistrationStatus(tournament));
  return visibleTournaments(current.rows);
}

export async function findTournament(slug: string) {
  const current = await ensureCatalog();
  if (!current.ready) return seedTournaments.filter((tournament) => tournament.slug === slug).map((tournament) => withRegistrationStatus(tournament))[0];
  return visibleTournaments(current.rows).find((tournament) => tournament.slug === slug);
}

export async function saveTournament(tournament: Tournament) {
  const current = await readRows();
  if (!current.ready) throw new Error("The tournaments table is not set up.");

  const { error } = await createSupabase().from("tournaments").upsert({
    slug: tournament.slug,
    payload: tournament,
    updated_at: new Date().toISOString(),
  });
  if (error) throw new Error(error.message);
}

export async function removeTournament(slug: string) {
  if (slug === markerSlug) return;
  const current = await readRows();
  if (!current.ready) throw new Error("The tournaments table is not set up.");

  const { error } = await createSupabase().from("tournaments").delete().eq("slug", slug);
  if (error) throw new Error(error.message);
}
