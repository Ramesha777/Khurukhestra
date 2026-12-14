import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AdminShell } from "@/components/admin-shell";
import { MatchResultForm } from "@/components/battleground/match-result-form";
import { LiveStreamEditor } from "@/components/admin/sections/live-stream-editor";
import { loadBattleground } from "@/lib/battleground/queries";
import { findMatchStream } from "@/lib/live-stream-queries";
import { isBattlegroundFormat } from "@/lib/labels";
import { requireTournamentManager } from "@/lib/organizers";
import { findTournament, tournamentsReady } from "@/lib/tournaments/store";

export default async function MatchResultPage({ params }: { params: Promise<{ slug: string; matchId: string }> }) {
  if (!(await tournamentsReady())) redirect("/admin/tournaments");
  const { slug, matchId } = await params;
  await requireTournamentManager(slug);
  const tournament = await findTournament(slug);
  if (!tournament) notFound();
  if (!isBattlegroundFormat(tournament.format)) redirect(`/admin/tournaments/${slug}`);
  const board = await loadBattleground(tournament);
  const match = board.matches.find((item) => item.id === matchId);
  if (!board.ready || !match) notFound();
  const group = board.stages.flatMap((stage) => stage.groups).find((item) => item.id === match.groupId);
  const teams = (group?.teamIds ?? []).map((id) => board.entrants.find((team) => team.id === id) ?? { id, name: id, members: [] });
  const stream = await findMatchStream(slug, match.id, true);

  return (
    <AdminShell active="Tournaments">
      <div className="admin-heading">
        <div>
          <div className="eyebrow">{match.stageName} · {match.groupName}</div>
          <h1>Match {match.matchNumber}</h1>
          <p>{match.mapName || "No map set"} · Enter the finishing order. Player kills add up to the team total.</p>
        </div>
        <Link className="btn" href={`/admin/tournaments/${slug}/battleground`}>
          Back to lobbies
        </Link>
      </div>
      <section className="card">
        {teams.length ? (
          <MatchResultForm
            tournamentId={slug}
            matchId={match.id}
            teams={teams}
            rules={board.rules}
            pointsPerKill={board.pointsPerKill}
            existing={match.results.map((result) => ({ teamId: result.teamId, position: result.position, kills: result.kills }))}
            existingPlayers={match.players}
          />
        ) : (
          <p className="text-sm text-zinc-400">Save a roster on this group before entering results.</p>
        )}
      </section>
      <LiveStreamEditor tournamentId={slug} matchId={match.id} stream={stream} />
    </AdminShell>
  );
}
