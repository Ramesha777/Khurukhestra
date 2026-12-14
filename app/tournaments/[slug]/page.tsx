import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BannerPreconnect } from "@/components/shared/banner-preconnect";
import { JsonLd } from "@/components/shared/json-ld";
import { TournamentDetail } from "@/components/tournaments/tournament-detail";
import { loadPublicBattleground } from "@/lib/battleground/queries";
import { isBattlegroundFormat } from "@/lib/labels";
import { getGame } from "@/lib/data/games";
import { isTournamentTab, type TournamentTab } from "@/lib/data/tournaments";
import { findTournament } from "@/lib/tournaments/store";
import { formatDateRange, formatNpr } from "@/lib/format";
import { site } from "@/lib/site";
import artwork from "@/components/images/image.png";
import { findTournamentStream } from "@/lib/live-stream-queries";
import { readTournamentPaymentSettings } from "@/lib/payment-settings-cache";
import { liveMatches } from "@/lib/match-day";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ tab?: string }>;
};

export const revalidate = 30;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const tournament = await findTournament(slug);
  if (!tournament) return { title: "Tournament" };
  const game = getGame(tournament.game);
  const pageUrl = `${site.url}/tournaments/${tournament.slug}`;
  const preview = `${game.name} · ${formatDateRange(tournament.startDate, tournament.endDate)} · Prize pool ${formatNpr(tournament.prizePool)}. ${tournament.description}`.slice(0, 240);
  const image = tournament.bannerUrl && /^https?:\/\//i.test(tournament.bannerUrl) ? tournament.bannerUrl : artwork.src;
  return {
    title: tournament.title,
    description: tournament.description,
    alternates: { canonical: pageUrl },
    openGraph: {
      type: "website",
      url: pageUrl,
      siteName: site.name,
      locale: "en_NP",
      title: `${tournament.title} · ${game.name}`,
      description: preview,
      images: [{ url: image, alt: `${tournament.title} banner` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${tournament.title} · ${game.name}`,
      description: preview,
      images: [image],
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
  const [board, liveStream, paymentSettings] = await Promise.all([
    isBattlegroundFormat(tournament.format) ? loadPublicBattleground(tournament.slug) : Promise.resolve(null),
    findTournamentStream(tournament.slug),
    readTournamentPaymentSettings(tournament.ownerId),
  ]);

  return (
    <>
      <BannerPreconnect urls={[tournament.bannerUrl]} />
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
        matches={liveMatches(tournament, board)}
      />
    </>
  );
}
