import type { Metadata } from "next";
import { AboutView } from "@/components/about/about-view";
import { readSiteCms } from "@/lib/site-cms";

export const metadata: Metadata = {
  title: "About Us",
  description: "Khurukshetra is building Nepal's esports future with fair competition, public results, and a circuit that reaches beyond Kathmandu.",
};

export default async function AboutPage() {
  const contact = await readSiteCms();
  return (
    <AboutView
      hrefs={{
        discord: contact.discord,
        facebook: contact.facebook,
        instagram: contact.instagram,
        tiktok: contact.tiktok,
        youtube: contact.youtube,
      }}
    />
  );
}
