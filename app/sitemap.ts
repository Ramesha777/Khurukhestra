import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { listTournaments } from "@/lib/tournaments/store";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const paths = ["", "/tournaments", "/about", "/contact", "/faq", "/rules", "/terms", "/privacy"];

  return [
    ...paths.map((path) => ({
      url: `${site.url}${path || "/"}`,
      lastModified: new Date("2026-12-04"),
      changeFrequency: "weekly" as const,
      priority: path === "" ? 1 : 0.7,
    })),
    ...(await listTournaments()).map((tournament) => ({
      url: `${site.url}/tournaments/${tournament.slug}`,
      lastModified: new Date(tournament.endDate),
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
  ];
}
