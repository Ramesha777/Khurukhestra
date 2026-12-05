import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { createSupabase } from "@/lib/supabase/server";
import { bannerByteLimit, bannerExtension, uploadBanner } from "@/lib/r2";

export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  const kind = String(form?.get("kind") ?? "");
  if (!(file instanceof File)) return NextResponse.json({ error: "Choose an image to upload." }, { status: 400 });
  if (kind !== "team-logo" && kind !== "payment-screenshot") {
    return NextResponse.json({ error: "Choose a valid registration image type." }, { status: 400 });
  }
  const extension = bannerExtension(file.type);
  if (!extension) return NextResponse.json({ error: "Use a JPG, PNG, WEBP, or GIF image." }, { status: 400 });
  if (file.size > bannerByteLimit) return NextResponse.json({ error: "Image must be 8 MB or smaller." }, { status: 400 });

  try {
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (kind === "team-logo") {
      const url = await uploadBanner({ type: file.type, bytes }, `team-logo-${randomUUID()}`, "registrations");
      return NextResponse.json({ url });
    }

    const key = `proofs/${randomUUID()}.${extension}`;
    const { error } = await createSupabase().storage.from("registration-proofs").upload(key, bytes, {
      contentType: file.type,
      cacheControl: "3600",
      upsert: false,
    });
    if (error) {
      console.error(error);
      return NextResponse.json({ error: "Private proof storage is not ready. Apply the payment checkout migration." }, { status: 503 });
    }
    return NextResponse.json({ key });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "The image could not be uploaded." }, { status: 500 });
  }
}
