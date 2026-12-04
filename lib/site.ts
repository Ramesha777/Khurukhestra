export const site = {
  name: "Khurukshetra",
  url: "https://khurukshetra.com",
  title: "Khurukshetra — Nepal's Esports Tournament Platform",
  description:
    "Join Nepal's premier esports tournament platform and compete for glory, recognition, and exciting prize pools.",
  email: "hello@khurukshetra.com",
  phone: "+977 1-4544120",
  mobile: "+977 980-1203344",
  hours: "Sunday–Friday, 10:00–18:00 NPT",
} as const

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

export const socials = [
  { id: "discord", label: "Discord", href: "https://discord.gg/khurukshetra" },
  { id: "facebook", label: "Facebook", href: "https://facebook.com/khurukshetra" },
  { id: "instagram", label: "Instagram", href: "https://instagram.com/khurukshetra" },
  { id: "tiktok", label: "TikTok", href: "https://www.tiktok.com/@khurukshetra" },
  { id: "youtube", label: "YouTube", href: "https://youtube.com/@khurukshetra" },
] as const

export type SocialId = (typeof socials)[number]["id"]
