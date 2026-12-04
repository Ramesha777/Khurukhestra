import { NextResponse } from "next/server";
import { getTournament } from "@/lib/data/tournaments";
import { textValue, validateRegistration } from "@/lib/forms";
import { canRegister } from "@/lib/labels";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ ok: false, errors: { form: "Invalid request." } }, { status: 400 });
  }

  const input = body as Record<string, unknown>;
  const errors = validateRegistration(input);
  const tournament = getTournament(textValue(input, "tournamentSlug"));
  if (!tournament || !canRegister(tournament.status)) {
    errors.form = "Registration is closed for this tournament.";
  }
  if (Object.keys(errors).length) {
    return NextResponse.json({ ok: false, errors }, { status: 400 });
  }

  return NextResponse.json({ ok: true, id: crypto.randomUUID() });
}
