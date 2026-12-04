import type { Metadata } from "next";
import { Container } from "@/components/shared/container";
import { PageHero } from "@/components/shared/page-hero";
import { TournamentExplorer } from "@/components/tournaments/tournament-explorer";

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

  return (
    <>
      <PageHero
        eyebrow="Tournaments"
        title="Find a lobby worth playing."
        description="Filter by game, format, registration status, and prize pool. Every card shows who is running it, how many slots are left, and whether you can still enter."
      />
      <Container className="py-12 sm:py-16">
        <TournamentExplorer initialGame={game} />
      </Container>
    </>
  );
}
