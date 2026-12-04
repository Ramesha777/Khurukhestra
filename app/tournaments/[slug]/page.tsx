import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/shared/json-ld";
import { TournamentDetail } from "@/components/tournaments/tournament-detail";
import { getGame } from "@/lib/data/games";
import { getTournament, isTournamentTab, tournaments, type TournamentTab } from "@/lib/data/tournaments";
import { site } from "@/lib/site";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ tab?: string }>;
};

export function generateStaticParams() {
  return tournaments.map((tournament) => ({ slug: tournament.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const tournament = getTournament(slug);
  if (!tournament) return { title: "Tournament" };
  const game = getGame(tournament.game);
  return {
    title: tournament.title,
    description: tournament.description,
    openGraph: {
      title: `${tournament.title} · ${game.name}`,
      description: tournament.description,
    },
  };
}

export default async function TournamentPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { tab } = await searchParams;
  const tournament = getTournament(slug);
  if (!tournament) notFound();
  const initialTab: TournamentTab = isTournamentTab(tab) ? tab : "overview";
  const game = getGame(tournament.game);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "SportsEvent",
          name: tournament.title,
          description: tournament.description,
          startDate: tournament.startDate,
          endDate: tournament.endDate,
          eventStatus: "https://schema.org/EventScheduled",
          eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode",
          location: {
            "@type": "VirtualLocation",
            url: `${site.url}/tournaments/${tournament.slug}`,
          },
          organizer: {
            "@type": "Organization",
            name: tournament.organizer,
            url: site.url,
          },
          offers: {
            "@type": "Offer",
            price: tournament.registrationFee,
            priceCurrency: "NPR",
            url: `${site.url}/tournaments/${tournament.slug}`,
          },
          sport: game.name,
        }}
      />
      <TournamentDetail tournament={tournament} initialTab={initialTab} />
    </>
  );
}
