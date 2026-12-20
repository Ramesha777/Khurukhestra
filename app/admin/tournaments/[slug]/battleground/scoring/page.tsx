import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AdminShell } from "@/components/admin-shell";
import { FlashNotice } from "@/components/notice-popup";
import { BattlegroundNav } from "@/components/admin/battleground-nav";
import { ScoreEntryList } from "@/components/admin/score-entry-list";
import { ScoringForm } from "@/components/battleground/scoring-form";
import { battlegroundSetupSql, loadBattleground } from "@/lib/battleground/queries";
import { isBattlegroundFormat } from "@/lib/labels";
import { requireTournamentManager } from "@/lib/organizers";
import { findTournament, tournamentsReady } from "@/lib/tournaments/store";

export default async function BattlegroundScoringPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ deletedMatch?: string }> }) {
  if (!(await tournamentsReady())) redirect("/admin/tournaments");
  const { slug } = await params;
  const { deletedMatch } = await searchParams;
  await requireTournamentManager(slug);
  const tournament = await findTournament(slug);
  if (!tournament) notFound();
  if (!isBattlegroundFormat(tournament.format)) redirect(`/admin/tournaments/${slug}`);
  const board = await loadBattleground(tournament);

  return (
    <AdminShell active="Tournaments">
      <div className="admin-heading">
        <div>
          <div className="eyebrow">Battleground</div>
          <h1>Scoring</h1>
          <p>Set placement points for {tournament.title}, then enter a match below the same way you will on match day.</p>
        </div>
        <Link className="btn" href={`/admin/tournaments/${slug}/battleground`}>
          Lobbies
        </Link>
      </div>
      <BattlegroundNav slug={slug} current="Scoring" />
      {deletedMatch === "1" ? <FlashNotice title="Match deleted" message="That match and its results were removed." clear={["deletedMatch"]} search="deletedMatch=1" /> : null}
      <div className="space-y-4">
      <section className="card">
        {board.ready ? (
          <ScoringForm tournamentId={slug} rules={board.rules} pointsPerKill={board.pointsPerKill} />
        ) : (
          <>
            <h2 className="text-lg font-semibold text-white">Create the battleground tables</h2>
            <p className="mt-2 mb-4 text-sm text-zinc-400">Run this once in the Supabase SQL editor. The placement form appears here after the tables exist.</p>
            <pre className="overflow-x-auto text-xs text-zinc-300">{battlegroundSetupSql()}</pre>
          </>
        )}
      </section>
      {board.ready ? <ScoreEntryList slug={slug} board={board} /> : null}
      </div>
    </AdminShell>
  );
}
