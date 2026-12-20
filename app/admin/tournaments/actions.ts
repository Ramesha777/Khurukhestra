"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin-auth";
import { canDeleteTournament, requireTournamentManager } from "@/lib/organizers";
import { applyWinner } from "@/lib/tournaments/bracket";
import { readTournamentFields, tournamentFromFields } from "@/lib/tournaments/form";
import { findTournament, removeTournament, saveTournament } from "@/lib/tournaments/store";
import { removeTournamentStorage } from "@/lib/tournaments/storage-cleanup";

export type TournamentFormState = {
  errors: Record<string, string>;
  message: string;
  createdSlug?: string;
};

function saveError(error: unknown) {
  const message = error instanceof Error ? error.message : "";
  if (/organizer migration/i.test(message)) return "Apply the organizer migration in Supabase before assigning an organiser.";
  if (/not set up/i.test(message)) return "Create the tournaments table in Supabase first.";
  return "";
}

function refresh(slug?: string) {
  revalidatePath("/");
  revalidatePath("/tournaments");
  revalidatePath("/admin");
  revalidatePath("/admin/tournaments");
  revalidatePath("/sitemap.xml");
  if (slug) {
    revalidatePath(`/tournaments/${slug}`);
    revalidatePath(`/admin/tournaments/${slug}`);
  }
}

export async function createTournamentAction(
  _state: TournamentFormState,
  formData: FormData,
): Promise<TournamentFormState> {
  const admin = await requireAdmin();
  if (admin.role === "helper") redirect("/admin/tournaments");
  const { errors, fields } = readTournamentFields(formData);
  if (Object.keys(errors).length) return { errors, message: "" };

  const existing = await findTournament(fields.slug);
  if (existing) return { errors: { slug: "That slug is already used." }, message: "" };

  try {
    await saveTournament(tournamentFromFields(fields), { ownerId: admin.id });
  } catch (error) {
    console.error(error);
    return { errors: { form: saveError(error) || "The tournament could not be saved." }, message: "" };
  }

  refresh(fields.slug);
  return { errors: {}, message: "", createdSlug: fields.slug };
}

export async function updateTournamentAction(
  _state: TournamentFormState,
  formData: FormData,
): Promise<TournamentFormState> {
  const slug = String(formData.get("slug") ?? "");
  const { tournament: existing } = await requireTournamentManager(slug);

  const { errors, fields } = readTournamentFields(formData, existing.slug);
  if (Object.keys(errors).length) return { errors, message: "" };

  try {
    await saveTournament(tournamentFromFields(fields, existing));
  } catch (error) {
    console.error(error);
    return { errors: { form: saveError(error) || "The tournament could not be updated." }, message: "" };
  }

  refresh(existing.slug);
  redirect(`/admin/tournaments/${existing.slug}?section=overview&updated=1`);
}

export async function deleteTournamentAction(formData: FormData) {
  const slug = String(formData.get("slug") ?? "");
  if (!slug) redirect("/admin/tournaments");
  const { admin, tournament } = await requireTournamentManager(slug);
  if (!canDeleteTournament(admin, tournament.ownerId)) redirect(`/admin/tournaments/${slug}?error=delete`);

  try {
    await removeTournament(slug);
  } catch (error) {
    console.error(error);
    redirect(`/admin/tournaments/${slug}?error=delete`);
  }

  try {
    await removeTournamentStorage(slug, tournament);
  } catch (error) {
    console.error(error);
  }

  refresh(slug);
  redirect("/admin/tournaments?deleted=1");
}

export async function pickBracketWinner(slug: string, matchId: string, winner: string) {
  const { tournament } = await requireTournamentManager(slug);
  if (!tournament?.bracket?.length) return;

  const bracket = applyWinner(tournament.bracket, matchId, winner);
  await saveTournament({ ...tournament, bracket });
  refresh(slug);
}
