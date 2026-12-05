"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin-auth";
import { applyWinner } from "@/lib/tournaments/bracket";
import { readTournamentFields, tournamentFromFields } from "@/lib/tournaments/form";
import { findTournament, removeTournament, saveTournament } from "@/lib/tournaments/store";

export type TournamentFormState = {
  errors: Record<string, string>;
  message: string;
};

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
  await requireAdmin();
  const { errors, fields } = readTournamentFields(formData);
  if (Object.keys(errors).length) return { errors, message: "" };

  const existing = await findTournament(fields.slug);
  if (existing) return { errors: { slug: "That slug is already used." }, message: "" };

  try {
    await saveTournament(tournamentFromFields(fields));
  } catch (error) {
    console.error(error);
    const missing = error instanceof Error && /not set up/i.test(error.message);
    return {
      errors: { form: missing ? "Create the tournaments table in Supabase first." : "The tournament could not be saved." },
      message: "",
    };
  }

  refresh(fields.slug);
  redirect(`/admin/tournaments/${fields.slug}`);
}

export async function updateTournamentAction(
  _state: TournamentFormState,
  formData: FormData,
): Promise<TournamentFormState> {
  await requireAdmin();
  const slug = String(formData.get("slug") ?? "");
  const existing = await findTournament(slug);
  if (!existing) return { errors: { form: "This tournament no longer exists." }, message: "" };

  const { errors, fields } = readTournamentFields(formData, existing.slug);
  if (Object.keys(errors).length) return { errors, message: "" };

  try {
    await saveTournament(tournamentFromFields(fields, existing));
  } catch (error) {
    console.error(error);
    const missing = error instanceof Error && /not set up/i.test(error.message);
    return {
      errors: { form: missing ? "Create the tournaments table in Supabase first." : "The tournament could not be updated." },
      message: "",
    };
  }

  refresh(existing.slug);
  return { errors: {}, message: "Tournament updated." };
}

export async function deleteTournamentAction(formData: FormData) {
  await requireAdmin();
  const slug = String(formData.get("slug") ?? "");
  if (!slug) redirect("/admin/tournaments");

  try {
    await removeTournament(slug);
  } catch (error) {
    console.error(error);
    redirect(`/admin/tournaments/${slug}?error=delete`);
  }

  refresh(slug);
  redirect("/admin/tournaments");
}

export async function pickBracketWinner(slug: string, matchId: string, winner: string) {
  await requireAdmin();
  const tournament = await findTournament(slug);
  if (!tournament?.bracket?.length) return;

  const bracket = applyWinner(tournament.bracket, matchId, winner);
  await saveTournament({ ...tournament, bracket });
  refresh(slug);
}
