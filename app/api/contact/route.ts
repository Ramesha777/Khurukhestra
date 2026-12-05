import { NextResponse } from "next/server";
import { textValue, validateContact } from "@/lib/forms";
import { createSupabase } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ ok: false, errors: { form: "Invalid request." } }, { status: 400 });
  }

  const input = body as Record<string, unknown>;
  const errors = validateContact(input);
  if (Object.keys(errors).length) {
    return NextResponse.json({ ok: false, errors }, { status: 400 });
  }

  const { data, error } = await createSupabase()
    .from("contact_messages")
    .insert({
      name: textValue(input, "name"),
      email: textValue(input, "email"),
      phone: textValue(input, "phone"),
      subject: textValue(input, "subject"),
      message: textValue(input, "message"),
    })
    .select("id")
    .single();

  if (error || !data) {
    console.error(error);
    return NextResponse.json({ ok: false, errors: { form: "The message could not be saved." } }, { status: 500 });
  }

  return NextResponse.json({ ok: true, id: data.id });
}
