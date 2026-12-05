import { CommunityCta } from "@/components/home/community-cta";
import { Hero } from "@/components/home/hero";
import { HowItWorks } from "@/components/home/how-it-works";
import { Partners } from "@/components/home/partners";
import { SupportedGames } from "@/components/home/supported-games";
import { UpcomingTournaments } from "@/components/home/upcoming-tournaments";
import { WhatWeDeliver } from "@/components/home/why-choose-us";
import { JsonLd } from "@/components/shared/json-ld";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";

export default function HomePage() {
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
      <UpcomingTournaments />
      <HowItWorks />
      <CommunityCta />
      <Partners />
    </>
  );
}
