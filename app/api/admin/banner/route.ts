import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/admin-auth";
import { bannerByteLimit, bannerExtension, uploadBanner } from "@/lib/r2";

export async function POST(request: Request) {
  const admin = await getCurrentAdmin().catch(() => null);
  if (!admin) return NextResponse.json({ error: "Administrator sign-in required." }, { status: 401 });
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Choose an image to upload." }, { status: 400 });
  }
  if (!bannerExtension(file.type)) {
    return NextResponse.json({ error: "Use a JPG, PNG, WEBP, or GIF image." }, { status: 400 });
  }
  if (file.size > bannerByteLimit) {
    return NextResponse.json({ error: "Image must be 8 MB or smaller." }, { status: 400 });
  }

  try {
    const url = await uploadBanner(
      { type: file.type, bytes: new Uint8Array(await file.arrayBuffer()) },
      String(form?.get("slug") ?? ""),
    );
    return NextResponse.json({ url });
  } catch (error) {
    console.error(error);
    const message = error instanceof Error ? error.message : "";
    if (message.startsWith("Use a ") || message.startsWith("Image must")) {
      return NextResponse.json({ error: message }, { status: 400 });
    }
    if (message.startsWith("Missing ")) {
      return NextResponse.json({ error: "R2 is not configured." }, { status: 500 });
    }
    return NextResponse.json({ error: "The banner could not be uploaded." }, { status: 500 });
  }
}
