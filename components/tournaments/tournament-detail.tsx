"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PanelSkeleton } from "@/components/loading/route-skeletons";
import { TournamentArt } from "@/components/shared/game-art";
import { StatusBadge } from "@/components/shared/status-badge";
import { Container } from "@/components/shared/container";
import { OverviewPanel } from "@/components/tournaments/overview-panel";
import { TournamentShare } from "@/components/tournaments/tournament-share";
import { RulesPanel } from "@/components/tournaments/rules-panel";
import { UpdatesPanel } from "@/components/tournaments/updates-panel";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getGame } from "@/lib/data/games";
import { isTournamentTab, tournamentTabs, type TournamentTab } from "@/lib/data/tournaments";
import type { BattlegroundBoard } from "@/lib/battleground/types";
import { formatDateRange, formatNpr } from "@/lib/format";
import { canRegister } from "@/lib/labels";
import { registrationPublicNote } from "@/lib/tournaments/status";
import { ctaClass } from "@/lib/styles";
import type { Tournament } from "@/lib/types";
import type { LiveStream } from "@/lib/live-streams";
import { LiveStreamCard } from "@/components/tournaments/live-stream-card";
import { MatchDay } from "@/components/tournaments/match-day";
import type { PaymentMethod } from "@/lib/payment-settings";
import type { DeskMatch } from "@/lib/match-day";

const SchedulePanel = dynamic(() => import("@/components/tournaments/schedule-panel").then((mod) => mod.SchedulePanel), { loading: () => <PanelSkeleton /> });
const RegisterDialog = dynamic(() => import("@/components/tournaments/register-dialog").then((mod) => mod.RegisterDialog));
const ParticipantsPanel = dynamic(() => import("@/components/tournaments/participants-panel").then((mod) => mod.ParticipantsPanel), { loading: () => <PanelSkeleton /> });
const ResultsPanel = dynamic(() => import("@/components/tournaments/results-panel").then((mod) => mod.ResultsPanel), { loading: () => <PanelSkeleton /> });
const MediaPanel = dynamic(() => import("@/components/tournaments/media-panel").then((mod) => mod.MediaPanel), { loading: () => <PanelSkeleton /> });

export function TournamentDetail({
  tournament,
  initialTab,
  board = null,
  liveStream = null,
  paymentMethods = [],
  matches = [],
}: {
  tournament: Tournament;
  initialTab: TournamentTab;
  board?: BattlegroundBoard | null;
  liveStream?: LiveStream | null;
  paymentMethods?: PaymentMethod[];
  matches?: DeskMatch[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [tab, setTab] = useState<TournamentTab>(initialTab);
  const [registerOpen, setRegisterOpen] = useState(false);
  const game = getGame(tournament.game);
  const open = canRegister(tournament.status);

  return (
    <article>
      <section className="relative pt-16">
        <TournamentArt tournament={tournament} showCopy={false} priority className="h-72 sm:h-96" />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#07080c] to-transparent" />
        <Container className="relative z-10 -mt-24 pb-6">
          <Link
            href="/tournaments"
            className="mb-4 flex h-12 w-fit items-center justify-center gap-2 rounded-lg border border-white/15 px-5 text-sm font-semibold text-zinc-200 transition hover:border-white/30 hover:bg-white/5 hover:text-white"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to tournaments
          </Link>
          <StatusBadge status={tournament.status} />
          <p className="mt-4 text-sm text-red-300">
            {game.name} · {tournament.organizer}
          </p>
          <h1 className="mt-2 max-w-4xl font-heading text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            {tournament.title}
          </h1>
          <dl className="mt-5 flex flex-wrap gap-x-8 gap-y-3 text-sm">
            <div>
              <dt className="text-zinc-400">Prize pool</dt>
              <dd className="font-medium text-white">{formatNpr(tournament.prizePool)}</dd>
            </div>
            <div>
              <dt className="text-zinc-400">Entry type</dt>
              <dd className="font-medium text-white">
                {tournament.teamType === "solo"
                  ? "Solo · 1 player"
                  : tournament.teamType === "duo"
                    ? "Duo · 2 players"
                    : `Squad · ${tournament.teamSize ?? 4} players`}
              </dd>
            </div>
            <div>
              <dt className="text-zinc-400">Dates</dt>
              <dd className="text-white">{formatDateRange(tournament.startDate, tournament.endDate)}</dd>
            </div>
            <div>
              <dt className="text-zinc-400">{tournament.teamType === "solo" ? "Players" : "Teams"}</dt>
              <dd className="text-white">
                {tournament.teams.length} / {tournament.teamLimit}
              </dd>
            </div>
            <div>
              <dt className="text-zinc-400">Registration</dt>
              <dd className="text-white">{registrationPublicNote(tournament)}</dd>
            </div>
          </dl>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button className={`${ctaClass} h-12 px-6`} disabled={!open} onClick={() => setRegisterOpen(true)}>
              {tournament.teamType === "solo" ? "Register as player" : "Register your team"}
            </Button>
            <TournamentShare
              title={tournament.title}
              slug={tournament.slug}
              game={game.name}
              startDate={tournament.startDate}
              endDate={tournament.endDate}
            />
          </div>
        </Container>
      </section>

      <Container className="pb-20">
        {liveStream ? <div className="mb-7"><LiveStreamCard stream={liveStream} tournamentName={tournament.title} /></div> : null}
        <MatchDay matches={matches} />
        <Tabs
          value={tab}
          onValueChange={(value) => {
            if (!isTournamentTab(value)) return;
            setTab(value);
            router.replace(`${pathname}?tab=${value}`, { scroll: false });
          }}
        >
          <div className="overflow-x-auto">
            <TabsList variant="line" className="h-12 w-max min-w-full justify-start bg-transparent">
              {tournamentTabs.map((item) => (
                <TabsTrigger key={item.value} value={item.value} className="h-10 px-3">
                  {item.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
          <TabsContent value="overview" className="pt-6">
            <OverviewPanel tournament={tournament} />
          </TabsContent>
          <TabsContent value="rules" className="pt-6">
            <RulesPanel tournament={tournament} />
          </TabsContent>
          <TabsContent value="participants" className="pt-6">
            {tab === "participants" ? <ParticipantsPanel tournament={tournament} board={board} /> : null}
          </TabsContent>
          <TabsContent value="schedule" className="pt-6">
            {tab === "schedule" ? <SchedulePanel tournament={tournament} board={board} /> : null}
          </TabsContent>
          <TabsContent value="results" className="pt-6">
            {tab === "results" ? <ResultsPanel tournament={tournament} board={board} /> : null}
          </TabsContent>
          <TabsContent value="media" className="pt-6">
            {tab === "media" ? <MediaPanel tournament={tournament} /> : null}
          </TabsContent>
          <TabsContent value="updates" className="pt-6">
            <UpdatesPanel tournament={tournament} />
          </TabsContent>
        </Tabs>
      </Container>
      {registerOpen ? <RegisterDialog tournament={tournament} paymentMethods={paymentMethods} open={registerOpen} onOpenChange={setRegisterOpen} /> : null}
    </article>
  );
}
