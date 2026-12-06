import type { Metadata } from "next";
import { BannerPreconnect } from "@/components/shared/banner-preconnect";
import { Container } from "@/components/shared/container";
import { PageHero } from "@/components/shared/page-hero";
import { TournamentExplorer } from "@/components/tournaments/tournament-explorer";
import { listTournaments } from "@/lib/tournaments/store";

export const revalidate = 30;

export const metadata: Metadata = {
  title: "Tournaments",
  description: "Browse Khurukshetra tournaments by game, format, registration status, and prize pool.",
};

export default async function TournamentsPage({
  searchParams,
}: {
  searchParams: Promise<{ game?: string }>;
}) {
  const { game } = await searchParams;
  const tournaments = await listTournaments();

  return (
    <>
      <BannerPreconnect urls={tournaments.map((tournament) => tournament.bannerUrl)} />
      <PageHero
        eyebrow="Tournaments"
        title="Find a lobby worth playing."
        description="Filter by game, format, registration status, and prize pool. Every card shows who is running it, how many slots are left, and whether you can still enter."
      />
      <Container className="py-12 sm:py-16">
        <TournamentExplorer tournaments={tournaments} initialGame={game} />
      </Container>
    </>
  );
}
