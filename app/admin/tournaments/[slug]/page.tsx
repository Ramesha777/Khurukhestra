import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { fillBracketAction } from "@/app/admin/tournaments/section-actions";
import { AdminShell } from "@/components/admin-shell";
import { BattlegroundNav } from "@/components/admin/battleground-nav";
import { BracketEditor } from "@/components/admin/bracket-editor";
import { AdminNote, ConfirmSubmit } from "@/components/admin/confirm-submit";
import { FlashNotice } from "@/components/notice-popup";
import { DeleteTournamentButton } from "@/components/admin/delete-tournament-button";
import { MediaEditor } from "@/components/admin/sections/media-editor";
import { LiveStreamEditor } from "@/components/admin/sections/live-stream-editor";
import { ParticipantsSection } from "@/components/admin/sections/participants-section";
import { PrizesEditor } from "@/components/admin/sections/prizes-editor";
import { RulesEditor } from "@/components/admin/sections/rules-editor";
import { GroupScheduleEditor } from "@/components/admin/group-schedule-editor";
import { ScheduleEditor } from "@/components/admin/sections/schedule-editor";
import { ScoresEditor } from "@/components/admin/sections/scores-editor";
import { PlacementsEditor } from "@/components/admin/sections/placements-editor";
import { StandingsEditor } from "@/components/admin/sections/standings-editor";
import { UpdatesEditor } from "@/components/admin/sections/updates-editor";
import { TournamentForm } from "@/components/admin/tournament-form";
import { getGame } from "@/lib/data/games";
import { isBattlegroundFormat, statusLabel } from "@/lib/labels";
import { teamLogoMap } from "@/lib/tournaments/logos";
import type { TournamentFields } from "@/lib/tournaments/form";
import { adminSections, isAdminSection, type AdminSection } from "@/lib/tournaments/sections";
import { loadBattleground } from "@/lib/battleground/queries";
import { canDeleteTournament, requireTournamentManager } from "@/lib/organizers";
import { findTournament, tournamentsReady } from "@/lib/tournaments/store";
import { findTournamentStream } from "@/lib/live-stream-queries";
import type { Tournament } from "@/lib/types";
import { cn } from "@/lib/utils";

export default async function TournamentWorkspacePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ section?: string; error?: string; assignError?: string; assigned?: string; removed?: string; created?: string; saved?: string; removedParticipant?: string; updated?: string }>;
}) {
  if (!(await tournamentsReady())) redirect("/admin/tournaments");
  const { slug } = await params;
  const query = await searchParams;
  const { section: requested, error, assignError, assigned, removed } = query;
  const { admin } = await requireTournamentManager(slug);
  const tournament = await findTournament(slug);
  if (!tournament) notFound();
  const section: AdminSection = isAdminSection(requested) ? requested : "overview";
  const tournamentStream = section === "livestream" ? await findTournamentStream(tournament.slug, true) : null;
  const flash = query.created === "1"
    ? { title: "Tournament created", message: `${tournament.title} is ready to manage.`, clear: ["created"] }
    : query.updated === "1"
      ? { title: "Tournament updated", message: "The public page now shows these details.", clear: ["updated"] }
    : query.saved === "bracket"
      ? { title: "Bracket updated", message: "The bracket was filled from the current participants.", clear: ["saved"] }
      : assigned === "1"
        ? { title: "Group saved", message: "The group is saved.", clear: ["assigned"] }
        : removed === "1"
          ? { title: "Team removed", message: "That team was removed from the group and is still registered.", clear: ["removed"] }
          : query.removedParticipant === "1"
            ? { title: "Participant removed", message: "That participant was removed from this tournament. Their entry remains on the Registrations page.", clear: ["removedParticipant"] }
            : null;
  const search = new URLSearchParams(Object.entries(query).filter((entry): entry is [string, string] => Boolean(entry[1]))).toString();

  return (
    <AdminShell active="Tournaments">
      {flash ? <FlashNotice title={flash.title} message={flash.message} clear={flash.clear} search={search} /> : null}
      <div className="admin-heading">
        <div>
          <div className="eyebrow">
            {getGame(tournament.game).name} · {statusLabel[tournament.status]}
          </div>
          <h1>{tournament.title}</h1>
          <p className="mt-1 text-xs text-zinc-500">/{tournament.slug}</p>
        </div>
        <div className="admin-tools">
          <Link className="btn" href="/admin/tournaments">
            All tournaments
          </Link>
          <Link className="btn" href={`/tournaments/${tournament.slug}?tab=${section === "livestream" ? "overview" : section}`}>
            View page
          </Link>
          {canDeleteTournament(admin, tournament.ownerId) ? <DeleteTournamentButton slug={tournament.slug} title={tournament.title} /> : null}
        </div>
      </div>
      <nav className="-mx-3 mb-1 flex max-w-full gap-2 overflow-x-auto px-3 pb-2 sm:mx-0 sm:px-0" aria-label="Tournament sections">
        {adminSections.map((item) => (
          <Link
            key={item.value}
            href={`/admin/tournaments/${tournament.slug}?section=${item.value}`}
            className={cn("btn shrink-0", section === item.value && "btn-primary")}
            aria-current={section === item.value ? "page" : undefined}
          >
            {item.label}
          </Link>
        ))}
      </nav>
      {error === "delete" ? <p className="mt-4 text-sm text-red-300">The tournament could not be deleted.</p> : null}
      {error === "helper" ? <p className="mt-4 text-sm text-red-300">The helper could not be removed.</p> : null}
      {section === "overview" ? <Overview tournament={tournament} /> : null}
      {section === "rules" ? <RulesEditor slug={tournament.slug} rules={tournament.rules} /> : null}
      {section === "participants" ? (
        <ParticipantsSection tournament={tournament} error={error} assignError={assignError} assigned={assigned === "1"} removed={removed === "1"} />
      ) : null}
      {section === "schedule" ? <Schedule tournament={tournament} /> : null}
      {section === "results" ? <Results tournament={tournament} error={error} /> : null}
      {section === "media" ? <MediaEditor slug={tournament.slug} media={tournament.media} /> : null}
      {section === "livestream" ? <LiveStreamEditor tournamentId={tournament.slug} stream={tournamentStream} /> : null}
      {section === "updates" ? (
        <UpdatesEditor
          slug={tournament.slug}
          updates={tournament.updates}
          today={new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kathmandu" }).format(new Date())}
        />
      ) : null}
    </AdminShell>
  );
}

function Overview({ tournament }: { tournament: Tournament }) {
  const values: TournamentFields = {
    slug: tournament.slug,
    title: tournament.title,
    game: tournament.game,
    format: tournament.format,
    status: tournament.status,
    organizer: tournament.organizer,
    prizePool: tournament.prizePool,
    registrationFee: tournament.registrationFee,
    registrationOpens: tournament.registrationOpens,
    registrationDeadline: tournament.registrationDeadline,
    startDate: tournament.startDate,
    endDate: tournament.endDate,
    teamLimit: tournament.teamLimit,
    teamType: tournament.teamType ?? "squad",
    teamSize: tournament.teamType === "solo" ? 1 : tournament.teamType === "duo" ? 2 : tournament.teamSize ?? 4,
    region: tournament.region,
    description: tournament.description,
    contactEmail: tournament.contactEmail,
    contactPhone: tournament.contactPhone ?? "",
    contactWhatsapp: tournament.contactWhatsapp ?? "",
    bannerUrl: tournament.bannerUrl ?? "",
    sponsors: (tournament.sponsors ?? []).map((sponsor) => ({
      name: sponsor.name,
      logoUrl: sponsor.logoUrl,
      websiteUrl: sponsor.websiteUrl ?? "",
    })),
    featured: Boolean(tournament.featured),
    resultsFormat: tournament.resultsFormat ?? (tournament.format === "bracket" ? "bracket" : "table"),
  };

  return (
    <>
      <section className="card admin-tournament-card mt-4">
        <h2 className="text-lg font-semibold text-white">Event details</h2>
        <p className="mt-1 mb-3 text-xs text-zinc-500">Shown on the public tournament page.</p>
        <TournamentForm mode="edit" values={values} />
      </section>
      <PrizesEditor slug={tournament.slug} prizes={tournament.prizes} />
    </>
  );
}

async function Schedule({ tournament }: { tournament: Tournament }) {
  if (isBattlegroundFormat(tournament.format)) {
    const board = await loadBattleground(tournament);
    const groups = board.ready
      ? board.stages.flatMap((stage) => stage.groups.map((group) => {
          const saved = board.matches.filter((match) => match.groupId === group.id);
          const drafted = saved.length
            ? saved.map((match) => ({
                key: match.id,
                id: match.id,
                matchNumber: String(match.matchNumber),
                date: match.date,
                time: match.time,
                mapName: match.mapName,
                roomId: match.roomId,
                posted: match.results.length > 0,
              }))
            : (tournament.groups ?? []).find((item) => item.name.trim().toLowerCase() === group.name.trim().toLowerCase())?.matches.map((match, index) => ({
                key: match.id,
                id: "",
                matchNumber: String(index + 1),
                date: match.date,
                time: match.time,
                mapName: match.map ?? "",
                roomId: match.roomId ?? "",
                posted: false,
              })) ?? [];
          return { id: group.id, label: `${stage.name} · ${group.name}`, teamCount: group.teamIds.length, matches: drafted };
        }))
      : [];
    return <GroupScheduleEditor slug={tournament.slug} startDate={tournament.startDate} scheduleReady={board.scheduleReady} ready={board.ready} groups={groups} />;
  }

  return (
    <>
      <ScheduleEditor slug={tournament.slug} groups={tournament.groups ?? []} startDate={tournament.startDate} />
      {tournament.bracket?.length ? (
        <p className="mt-4 text-xs text-zinc-500">
          Edit the public bracket in{" "}
          <Link className="text-red-300 underline" href={`/admin/tournaments/${tournament.slug}?section=results`}>
            Results
          </Link>
          .
        </p>
      ) : null}
    </>
  );
}

function Results({ tournament, error }: { tournament: Tournament; error?: string }) {
  if (isBattlegroundFormat(tournament.format)) {
    return (
      <section className="card mt-4">
        <h2 className="text-lg font-semibold text-white">Battleground scoring</h2>
        <p className="mt-1 mb-3 text-xs text-zinc-500">Manage lobbies and standings.</p>
        <BattlegroundNav slug={tournament.slug} current="Lobbies" />
      </section>
    );
  }

  const mode = tournament.resultsFormat ?? (tournament.format === "bracket" ? "bracket" : "table");
  if (mode !== "bracket") {
    return (
      <>
        <PlacementsEditor slug={tournament.slug} teams={tournament.teams} placements={tournament.placements ?? []} />
        <StandingsEditor
          key={tournament.teams.map((team) => team.id).join("|")}
          slug={tournament.slug}
          teams={tournament.teams}
          standings={tournament.standings ?? []}
        />
      </>
    );
  }

  const rounds = tournament.bracket ?? [];
  const signature = rounds.map((round) => round.matches.map((match) => `${match.teamA}/${match.teamB}`).join(",")).join(";");
  const logos = teamLogoMap(tournament.teams);
  return (
    <>
      {error === "save" ? <AdminNote>The bracket could not be saved. Try again.</AdminNote> : null}
      <PlacementsEditor slug={tournament.slug} teams={tournament.teams} placements={tournament.placements ?? []} />
      <section className="card mt-4">
        <h2 className="text-lg font-semibold text-white">Bracket draw</h2>
        <p className="mt-1 mb-3 text-xs text-zinc-500">{tournament.teams.length} of {tournament.teamLimit} slots filled. Filling replaces the current bracket.</p>
        <ConfirmSubmit
          action={fillBracketAction}
          fields={{ slug: tournament.slug }}
          label="Fill bracket from participants"
          title="Fill bracket from participants?"
          confirm="This clears picked winners and scores."
        />
      </section>
      {rounds.length ? <BracketEditor slug={tournament.slug} rounds={rounds} prizes={tournament.prizes} logos={logos} /> : null}
      <ScoresEditor key={signature} slug={tournament.slug} rounds={rounds} />
    </>
  );
}
