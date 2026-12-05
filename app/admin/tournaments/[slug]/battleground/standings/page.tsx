import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AdminShell } from "@/components/admin-shell";
import { BattlegroundNav } from "@/components/admin/battleground-nav";
import { PublicBoard } from "@/components/battleground/public-board";
import { battlegroundSetupSql, loadBattleground } from "@/lib/battleground/queries";
import { isBattlegroundFormat } from "@/lib/labels";
import { findTournament, tournamentsReady } from "@/lib/tournaments/store";

export default async function BattlegroundStandingsPage({ params }: { params: Promise<{ slug: string }> }) {
  if (!(await tournamentsReady())) redirect("/admin/tournaments");
  const { slug } = await params;
  const tournament = await findTournament(slug);
  if (!tournament) notFound();
  if (!isBattlegroundFormat(tournament.format)) redirect(`/admin/tournaments/${slug}`);
  const board = await loadBattleground(tournament);

  return (
    <AdminShell active="Tournaments">
      <div className="admin-heading">
        <div>
          <div className="eyebrow">Battleground</div>
          <h1>Standings</h1>
          <p>Combined from every posted match in the stage or group you select. Wins are first-place finishes.</p>
        </div>
        <Link className="btn" href={`/tournaments/${slug}?tab=results`}>
          Public view
        </Link>
      </div>
      <BattlegroundNav slug={slug} current="Standings" />
      <section className="card">
        {board.ready ? <PublicBoard tournamentId={slug} board={board} editable /> : (
          <>
            <h2 className="text-lg font-semibold text-white">Create the battleground tables</h2>
            <p className="mt-2 mb-4 text-sm text-zinc-400">Run this once in the Supabase SQL editor. Standings appear after a match is posted.</p>
            <pre className="overflow-x-auto text-xs text-zinc-300">{battlegroundSetupSql()}</pre>
          </>
        )}
      </section>
    </AdminShell>
  );
}
