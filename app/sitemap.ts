import type { MetadataRoute } from "next";
import { tournaments } from "@/lib/data/tournaments";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", "/tournaments", "/about", "/contact", "/faq", "/rules", "/terms", "/privacy"];

  return [
    ...paths.map((path) => ({
      url: `${site.url}${path || "/"}`,
      lastModified: new Date("2026-12-04"),
      changeFrequency: "weekly" as const,
      priority: path === "" ? 1 : 0.7,
    })),
    ...tournaments.map((tournament) => ({
      url: `${site.url}/tournaments/${tournament.slug}`,
      lastModified: new Date(tournament.endDate),
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
  ];
}
