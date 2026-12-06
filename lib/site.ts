function vercelOrigin() {
  if (!process.env.VERCEL) return "";
  const host = (process.env.VERCEL_ENV === "production"
    ? process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL
    : process.env.VERCEL_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL)?.trim();
  return host ? `https://${host.replace(/^https?:\/\//, "")}` : "";
}

export function siteOrigin() {
  const configured = process.env.APP_BASE_URL?.trim().replace(/\/$/, "");
  if (configured && !/^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/i.test(configured)) return configured;
  return vercelOrigin() || "https://khurukshetra.com";
}

export const socials = [
  { id: "discord", label: "Discord", href: "https://discord.gg/khurukshetra" },
  { id: "facebook", label: "Facebook", href: "https://facebook.com/khurukshetra" },
  { id: "instagram", label: "Instagram", href: "https://instagram.com/khurukshetra" },
  { id: "tiktok", label: "TikTok", href: "https://www.tiktok.com/@khurukshetra" },
  { id: "youtube", label: "YouTube", href: "https://youtube.com/@khurukshetra" },
] as const;

export type SocialId = (typeof socials)[number]["id"];

export type SiteCms = {
  email: string;
  phone: string;
  mobile: string;
  whatsapp: string;
  hours: string;
  discord: string;
  facebook: string;
  instagram: string;
  tiktok: string;
  youtube: string;
};

export function socialHref(source: Pick<SiteCms, SocialId> | undefined, id: SocialId) {
  if (!source) return socials.find((item) => item.id === id)?.href ?? "";
  return source[id];
}

export function dialDigits(value: string) {
  const digits = value.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("977")) return digits;
  if (digits.startsWith("0")) return `977${digits.slice(1)}`;
  if (digits.length === 10) return `977${digits}`;
  return digits;
}

export const site = {
  name: "Khurukshetra",
  get url() {
    return siteOrigin();
  },
  title: "Khurukshetra — Nepal's Esports Tournament Platform",
  description:
    "Join Nepal's premier esports tournament platform and compete for glory, recognition, and exciting prize pools.",
  email: "hello@khurukshetra.com",
  phone: "+977 1-4544120",
  mobile: "+977 980-1203344",
  hours: "Sunday–Friday, 10:00–18:00 NPT",
}

export const nav = [
  { href: "/", label: "Home" },
  { href: "/tournaments", label: "Tournaments" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
] as const

export const footerPlatform = [
  { href: "/", label: "Home" },
  { href: "/tournaments", label: "Tournaments" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
  { href: "/admin", label: "Admin" },
] as const

export const footerSupport = [
  { href: "/faq", label: "FAQs" },
  { href: "/rules", label: "Rules" },
  { href: "/terms", label: "Terms & Conditions" },
  { href: "/privacy", label: "Privacy Policy" },
] as const

