import { NextResponse } from "next/server";
import { games } from "@/lib/data/games";
import { textValue, validateTeam } from "@/lib/forms";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ ok: false, errors: { form: "Invalid request." } }, { status: 400 });
  }

  const input = body as Record<string, unknown>;
  const errors = validateTeam(input);
  if (!games.some((game) => game.id === textValue(input, "game"))) {
    errors.game = "Choose a supported game.";
  }
  if (Object.keys(errors).length) {
    return NextResponse.json({ ok: false, errors }, { status: 400 });
  }

  return NextResponse.json({ ok: true, id: crypto.randomUUID() });
}
