import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/shared/json-ld";
import { TournamentDetail } from "@/components/tournaments/tournament-detail";
import { loadBattleground } from "@/lib/battleground/queries";
import { isBattlegroundFormat } from "@/lib/labels";
import { getGame } from "@/lib/data/games";
import { isTournamentTab, type TournamentTab } from "@/lib/data/tournaments";
import { findTournament } from "@/lib/tournaments/store";
import { site } from "@/lib/site";
import { findTournamentStream } from "@/lib/live-stream-queries";
import { readPaymentSettings } from "@/lib/payment-settings";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ tab?: string }>;
};

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const tournament = await findTournament(slug);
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
  const tournament = await findTournament(slug);
  if (!tournament) notFound();
  const initialTab: TournamentTab = isTournamentTab(tab) ? tab : "overview";
  const game = getGame(tournament.game);
  const board = isBattlegroundFormat(tournament.format) ? await loadBattleground(tournament) : null;
  const liveStream = await findTournamentStream(tournament.slug);
  const paymentSettings = await readPaymentSettings();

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
      <TournamentDetail
        tournament={tournament}
        initialTab={initialTab}
        board={board}
        liveStream={liveStream}
        paymentMethods={paymentSettings.methods.filter((method) => method.enabled)}
      />
    </>
  );
}
