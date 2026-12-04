"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { TournamentArt } from "@/components/shared/game-art";
import { StatusBadge } from "@/components/shared/status-badge";
import { Container } from "@/components/shared/container";
import { MediaPanel } from "@/components/tournaments/media-panel";
import { OverviewPanel } from "@/components/tournaments/overview-panel";
import { ParticipantsPanel } from "@/components/tournaments/participants-panel";
import { RegisterDialog } from "@/components/tournaments/register-dialog";
import { ResultsPanel } from "@/components/tournaments/results-panel";
import { RulesPanel } from "@/components/tournaments/rules-panel";
import { SchedulePanel } from "@/components/tournaments/schedule-panel";
import { UpdatesPanel } from "@/components/tournaments/updates-panel";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getGame } from "@/lib/data/games";
import { isTournamentTab, tournamentTabs, type TournamentTab } from "@/lib/data/tournaments";
import { formatDateRange, formatNpr } from "@/lib/format";
import { canRegister } from "@/lib/labels";
import { ctaClass } from "@/lib/styles";
import type { Tournament } from "@/lib/types";

export function TournamentDetail({
  tournament,
  initialTab,
}: {
  tournament: Tournament;
  initialTab: TournamentTab;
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
        <TournamentArt tournament={tournament} showCopy={false} className="h-72 sm:h-96" />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#07080c] to-transparent" />
        <Container className="relative z-10 -mt-24 pb-6">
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
              <dt className="text-zinc-400">Dates</dt>
              <dd className="text-white">{formatDateRange(tournament.startDate, tournament.endDate)}</dd>
            </div>
            <div>
              <dt className="text-zinc-400">Teams</dt>
              <dd className="text-white">
                {tournament.teams.length} / {tournament.teamLimit}
              </dd>
            </div>
          </dl>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button className={`${ctaClass} h-12 px-6`} disabled={!open} onClick={() => setRegisterOpen(true)}>
              Register your team
            </Button>
            {open ? null : <p className="text-sm text-zinc-400">Registration is not open for this tournament.</p>}
          </div>
        </Container>
      </section>

      <Container className="pb-20">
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
            <ParticipantsPanel tournament={tournament} />
          </TabsContent>
          <TabsContent value="schedule" className="pt-6">
            <SchedulePanel tournament={tournament} />
          </TabsContent>
          <TabsContent value="results" className="pt-6">
            <ResultsPanel tournament={tournament} />
          </TabsContent>
          <TabsContent value="media" className="pt-6">
            <MediaPanel tournament={tournament} />
          </TabsContent>
          <TabsContent value="updates" className="pt-6">
            <UpdatesPanel tournament={tournament} />
          </TabsContent>
        </Tabs>
      </Container>
      <RegisterDialog tournament={tournament} open={registerOpen} onOpenChange={setRegisterOpen} />
    </article>
  );
}
