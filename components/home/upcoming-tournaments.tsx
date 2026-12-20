import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BannerPreconnect } from "@/components/shared/banner-preconnect";
import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { TournamentCard } from "@/components/tournaments/tournament-card";
import { Button } from "@/components/ui/button";
import { listTournaments } from "@/lib/tournaments/store";

export async function UpcomingTournaments() {
  const events = (await listTournaments()).filter((tournament) => tournament.featured).slice(0, 4);

  return (
    <section className="py-16 sm:py-20" aria-labelledby="upcoming-heading">
      <BannerPreconnect urls={events.map((tournament) => tournament.bannerUrl)} />
      <Container>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <SectionHeading
            id="upcoming-heading"
            eyebrow="Open for entry"
            title="Tournament Registration"
            highlight="Registration"
            description="Prize, slots, and the deadline sit on the card."
          />
        </div>
        {events.length ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {events.map((tournament) => (
              <TournamentCard key={tournament.slug} tournament={tournament} />
            ))}
          </div>
        ) : (
          <p className="mt-8 rounded-2xl border border-dashed border-white/15 px-6 py-12 text-center text-sm text-zinc-400">
            No tournaments are open for registration yet.
          </p>
        )}
        <div className="mt-8 flex justify-center">
          <Button asChild size="lg" className="h-11 gap-2 rounded-lg px-5 font-semibold">
            <Link href="/tournaments">
              Explore tournaments
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </Container>
    </section>
  );
}
