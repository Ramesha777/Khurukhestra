import { cache } from "react";
import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";
import { site, socials, type SiteCms, type SocialId } from "@/lib/site";
import { createSupabase } from "@/lib/supabase/server";

export type { SiteCms };

const catalogSlug = "_catalog";

function socialDefault(id: SocialId) {
  return socials.find((item) => item.id === id)?.href ?? "";
}

export function defaultSiteCms(): SiteCms {
  return {
    email: site.email,
    phone: site.phone,
    mobile: site.mobile,
    whatsapp: "",
    hours: site.hours,
    discord: socialDefault("discord"),
    facebook: socialDefault("facebook"),
    instagram: socialDefault("instagram"),
    tiktok: socialDefault("tiktok"),
    youtube: socialDefault("youtube"),
  };
}

function readCms(payload: unknown): SiteCms {
  const defaults = defaultSiteCms();
  if (!payload || typeof payload !== "object") return defaults;
  const cms = (payload as { cms?: unknown }).cms;
  if (!cms || typeof cms !== "object") return defaults;
  const row = cms as Record<string, unknown>;
  const text = (key: keyof SiteCms, fallback: string) => (typeof row[key] === "string" ? row[key].trim() : fallback);
  return {
    email: text("email", defaults.email) || defaults.email,
    phone: text("phone", defaults.phone),
    mobile: text("mobile", defaults.mobile),
    whatsapp: text("whatsapp", ""),
    hours: text("hours", defaults.hours) || defaults.hours,
    discord: text("discord", defaults.discord),
    facebook: text("facebook", defaults.facebook),
    instagram: text("instagram", defaults.instagram),
    tiktok: text("tiktok", defaults.tiktok),
    youtube: text("youtube", defaults.youtube),
  };
}

async function readSiteCmsUncached() {
  const { data, error } = await createSupabase().from("tournaments").select("payload").eq("slug", catalogSlug).maybeSingle();
  if (error) {
    if (error.code === "PGRST205" || /could not find the table|schema cache/i.test(error.message)) return defaultSiteCms();
    throw new Error(error.message);
  }
  return readCms(data?.payload);
}

export const readSiteCms = cache(() =>
  unstable_cache(readSiteCmsUncached, ["site-cms"], { revalidate: 60, tags: ["site-cms"] })(),
);

export async function saveSiteCms(cms: SiteCms) {
  const supabase = createSupabase();
  const current = await supabase.from("tournaments").select("payload").eq("slug", catalogSlug).maybeSingle();
  if (current.error) throw new Error(current.error.message);
  const payload = current.data?.payload && typeof current.data.payload === "object" ? current.data.payload : { seeded: true };
  const { error } = await supabase.from("tournaments").upsert({
    slug: catalogSlug,
    payload: { ...payload, cms },
    updated_at: new Date().toISOString(),
  });
  if (error) throw new Error(error.message);
  revalidateTag("site-cms");
  revalidatePath("/");
  revalidatePath("/about");
  revalidatePath("/contact");
}
