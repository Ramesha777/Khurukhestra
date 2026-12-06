import { Suspense } from "react";
import { CommunityCta } from "@/components/home/community-cta";
import { CardGridSkeleton } from "@/components/loading/route-skeletons";
import { Hero } from "@/components/home/hero";
import { HowItWorks } from "@/components/home/how-it-works";
import { Partners } from "@/components/home/partners";
import { SupportedGames } from "@/components/home/supported-games";
import { UpcomingTournaments } from "@/components/home/upcoming-tournaments";
import { WhatWeDeliver } from "@/components/home/why-choose-us";
import { JsonLd } from "@/components/shared/json-ld";
import { site } from "@/lib/site";
import { readSiteCms } from "@/lib/site-cms";

export const revalidate = 60;

export default async function HomePage() {
  const contact = await readSiteCms();
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "SportsOrganization",
          name: site.name,
          url: site.url,
          email: site.email,
          telephone: site.phone,
          areaServed: "Nepal",
          description: site.description,
        }}
      />
      <Hero />
      <WhatWeDeliver />
      <SupportedGames />
      <Suspense fallback={<div className="mx-auto max-w-6xl px-4 py-16"><CardGridSkeleton count={4} /></div>}>
        <UpcomingTournaments />
      </Suspense>
      <HowItWorks />
      <CommunityCta
        hrefs={{
          discord: contact.discord,
          facebook: contact.facebook,
          instagram: contact.instagram,
          tiktok: contact.tiktok,
          youtube: contact.youtube,
        }}
      />
      <Partners />
    </>
  );
}
