import { NextResponse } from "next/server";
import { findTournament } from "@/lib/tournaments/store";
import { registrationMembers, textValue, validateRegistration } from "@/lib/forms";
import { canRegister } from "@/lib/labels";
import { createSupabase } from "@/lib/supabase/server";
import { paymentMethodIds } from "@/lib/payment-settings";
import { readTournamentPaymentSettings } from "@/lib/payment-settings-cache";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ ok: false, errors: { form: "Invalid request." } }, { status: 400 });
  }

  const input = body as Record<string, unknown>;
  const tournament = await findTournament(textValue(input, "tournamentSlug"));
  const teamType = tournament?.teamType ?? "squad";
  const teamSize = teamType === "solo" ? 1 : teamType === "duo" ? 2 : tournament?.teamSize ?? 4;
  const errors = validateRegistration(input, teamType, teamSize);
  const paymentMethod = textValue(input, "paymentMethod");
  if (!paymentMethodIds.some((id) => id === paymentMethod)) {
    errors.paymentMethod = "Choose a valid payment method.";
  } else {
    const paymentSettings = await readTournamentPaymentSettings(tournament?.ownerId);
    if (!paymentSettings.ready || !paymentSettings.methods.some((method) => method.id === paymentMethod && method.enabled)) {
      errors.paymentMethod = "This payment method is unavailable. Please choose another method or contact the organizer.";
    }
  }
  if (!tournament || !canRegister(tournament.status)) {
    errors.form = "Registration is closed for this tournament.";
  }
  if (Object.keys(errors).length || !tournament) {
    return NextResponse.json({ ok: false, errors }, { status: 400 });
  }

  const members = registrationMembers(input);
  const captain = members[0]?.name ?? "";
  const screenshotKey = textValue(input, "paymentScreenshotKey");
  const proof = await createSupabase().storage.from("registration-proofs").createSignedUrl(screenshotKey, 30);
  if (proof.error) {
    return NextResponse.json({ ok: false, errors: { paymentScreenshotKey: "Upload a valid payment screenshot." } }, { status: 400 });
  }
  const entry = {
    tournament_slug: tournament.slug,
    team_name: teamType === "solo" ? captain : textValue(input, "teamName"),
    captain,
    email: textValue(input, "email"),
    phone: textValue(input, "phone"),
    transaction_id: textValue(input, "transactionId"),
    members,
    payment_method: paymentMethod,
    team_logo_url: textValue(input, "teamLogoUrl") || null,
    payment_screenshot_key: screenshotKey,
    fee_amount: tournament.registrationFee,
  };
  const supabase = createSupabase();
  let insert: Record<string, unknown> = { ...entry };
  let saved = await supabase.from("registrations").insert(insert).select("id").single();
  if (saved.error && /transaction_id/i.test(saved.error.message ?? "")) {
    const { transaction_id: _transactionId, ...withoutTransaction } = insert;
    insert = withoutTransaction;
    saved = await supabase.from("registrations").insert(insert).select("id").single();
  }
  if (saved.error && /fee_amount/i.test(saved.error.message ?? "")) {
    const { fee_amount: _feeAmount, ...withoutFee } = insert;
    insert = withoutFee;
    saved = await supabase.from("registrations").insert(insert).select("id").single();
  }
  const { data, error } = saved;

  if (error || !data) {
    console.error(error);
    if (/members|payment_method|team_logo_url|payment_screenshot_key/i.test(error?.message ?? "")) {
      return NextResponse.json({ ok: false, errors: { form: "Apply the registration and payment checkout migrations in Supabase before accepting entries." } }, { status: 503 });
    }
    return NextResponse.json({ ok: false, errors: { form: "Registration could not be saved." } }, { status: 500 });
  }

  return NextResponse.json({ ok: true, id: data.id });
}
