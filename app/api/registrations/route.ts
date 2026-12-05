import { NextResponse } from "next/server";
import { findTournament } from "@/lib/tournaments/store";
import { textValue, validateRegistration } from "@/lib/forms";
import { canRegister } from "@/lib/labels";
import { createSupabase } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ ok: false, errors: { form: "Invalid request." } }, { status: 400 });
  }

  const input = body as Record<string, unknown>;
  const errors = validateRegistration(input);
  const tournament = await findTournament(textValue(input, "tournamentSlug"));
  if (!tournament || !canRegister(tournament.status)) {
    errors.form = "Registration is closed for this tournament.";
  }
  if (Object.keys(errors).length || !tournament) {
    return NextResponse.json({ ok: false, errors }, { status: 400 });
  }

  const entry = {
    tournament_slug: tournament.slug,
    team_name: textValue(input, "teamName"),
    captain: textValue(input, "captain"),
    email: textValue(input, "email"),
    phone: textValue(input, "phone"),
    transaction_id: textValue(input, "transactionId"),
  };
  const supabase = createSupabase();
  let saved = await supabase.from("registrations").insert(entry).select("id").single();
  if (saved.error && (saved.error.code === "42703" || /column .* does not exist/i.test(saved.error.message ?? ""))) {
    const { transaction_id: _transactionId, ...withoutTransaction } = entry;
    saved = await supabase.from("registrations").insert(withoutTransaction).select("id").single();
  }
  const { data, error } = saved;

  if (error || !data) {
    console.error(error);
    return NextResponse.json({ ok: false, errors: { form: "Registration could not be saved." } }, { status: 500 });
  }

  return NextResponse.json({ ok: true, id: data.id });
}
