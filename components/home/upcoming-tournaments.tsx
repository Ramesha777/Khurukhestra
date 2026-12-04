import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { TournamentCard } from "@/components/tournaments/tournament-card";
import { getFeaturedTournaments } from "@/lib/data/tournaments";

export function UpcomingTournaments() {
  const events = getFeaturedTournaments();

  return (
    <section className="py-16 sm:py-20" aria-labelledby="upcoming-heading">
      <Container>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <SectionHeading
            id="upcoming-heading"
            eyebrow="Open for entry"
            title="Tournament Registration"
            highlight="Registration"
            description="Prize, slots, and the deadline sit on the card."
          />
          <Link href="/tournaments" className="inline-flex items-center gap-1 text-sm font-semibold text-red-500 hover:text-red-400">
            View All Tournaments
            <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {events.map((tournament) => (
            <TournamentCard key={tournament.slug} tournament={tournament} />
          ))}
        </div>
      </Container>
    </section>
  );
}
