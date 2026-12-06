"use server";

import { contactDial } from "@/lib/tournaments/form";
import { requireSuperAdmin } from "@/lib/admin-auth";
import { saveSiteCms, type SiteCms } from "@/lib/site-cms";

export type SiteCmsState = { error: string; message: string };

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function validNumber(value: string) {
  return !value || /^\d{8,15}$/.test(contactDial(value));
}

function tidyUrl(value: string) {
  if (!value) return "";
  const withScheme = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  try {
    const url = new URL(withScheme);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    if (!url.hostname.includes(".")) return null;
    return withScheme;
  } catch {
    return null;
  }
}

export async function saveSiteCmsAction(_state: SiteCmsState, formData: FormData): Promise<SiteCmsState> {
  await requireSuperAdmin();
  const discord = tidyUrl(text(formData, "discord"));
  const facebook = tidyUrl(text(formData, "facebook"));
  const instagram = tidyUrl(text(formData, "instagram"));
  const tiktok = tidyUrl(text(formData, "tiktok"));
  const youtube = tidyUrl(text(formData, "youtube"));
  const cms: SiteCms = {
    email: text(formData, "email"),
    phone: text(formData, "phone"),
    mobile: text(formData, "mobile"),
    whatsapp: text(formData, "whatsapp"),
    hours: text(formData, "hours"),
    discord: discord ?? "",
    facebook: facebook ?? "",
    instagram: instagram ?? "",
    tiktok: tiktok ?? "",
    youtube: youtube ?? "",
  };
  if (!emailPattern.test(cms.email)) return { error: "Enter a valid email.", message: "" };
  if (!validNumber(cms.phone)) return { error: "Enter a phone number players can call.", message: "" };
  if (!validNumber(cms.mobile)) return { error: "Enter a second phone number, or leave it blank.", message: "" };
  if (!validNumber(cms.whatsapp)) return { error: "Enter a WhatsApp number, or leave it blank.", message: "" };
  if (cms.hours.length < 3 || cms.hours.length > 80) return { error: "Enter the desk hours in a short line.", message: "" };
  if (discord === null) return { error: "Enter a Discord link, or leave it blank.", message: "" };
  if (facebook === null) return { error: "Enter a Facebook link, or leave it blank.", message: "" };
  if (instagram === null) return { error: "Enter an Instagram link, or leave it blank.", message: "" };
  if (tiktok === null) return { error: "Enter a TikTok link, or leave it blank.", message: "" };
  if (youtube === null) return { error: "Enter a YouTube link, or leave it blank.", message: "" };

  try {
    await saveSiteCms(cms);
  } catch {
    return { error: "The contact details could not be saved.", message: "" };
  }
  return { error: "", message: "The public contact details and social links are updated." };
}
