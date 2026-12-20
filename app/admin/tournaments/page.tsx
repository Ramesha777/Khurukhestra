import { readFileSync } from "node:fs";
import { join } from "node:path";
import Link from "next/link";
import { AdminShell } from "@/components/admin-shell";
import { FlashNotice } from "@/components/notice-popup";
import { TournamentRow } from "@/components/admin/tournament-row";
import { getGame } from "@/lib/data/games";
import { statusLabel } from "@/lib/labels";
import { requireAdmin } from "@/lib/admin-auth";
import { listManagedTournaments } from "@/lib/organizers";
import { ownersColumnReady, tournamentsReady } from "@/lib/tournaments/store";

const setupSql = readFileSync(join(process.cwd(), "supabase/migrations/20261204100000_core.sql"), "utf8");

export default async function AdminTournamentsPage({ searchParams }: { searchParams: Promise<{ deleted?: string }> }) {
  const ready = await tournamentsReady();
  if (!ready) {
    return (
      <AdminShell active="Tournaments">
        <div className="admin-heading">
          <div>
            <div className="eyebrow">Organizer tools</div>
            <h1>Tournaments</h1>
            <p>Run this once in the Supabase SQL Editor, then reload this page.</p>
          </div>
        </div>
        <section className="card">
          <pre className="overflow-x-auto text-sm leading-relaxed text-zinc-200">{setupSql}</pre>
        </section>
      </AdminShell>
    );
  }

  const admin = await requireAdmin();
  const [{ deleted }, tournaments, ownersReady] = await Promise.all([searchParams, listManagedTournaments(admin), ownersColumnReady()]);

  return (
    <AdminShell active="Tournaments">
      {deleted === "1" ? <FlashNotice title="Tournament deleted" message="It is no longer on the public site, and its uploaded pictures were removed from storage." clear={["deleted"]} search="deleted=1" /> : null}
      <div className="admin-heading">
        <div>
          <div className="eyebrow">Organizer tools</div>
          <h1>Tournaments</h1>
          <p>Select a tournament to manage its sections.</p>
        </div>
        {admin.role === "helper" ? null : (
          <Link className="btn btn-primary" href="/admin/tournaments/new">
            New tournament
          </Link>
        )}
      </div>
      {!ownersReady ? (
        <p className="mb-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-100">
          Paste the organizer migration in the Supabase SQL Editor before organisers are kept separate.
        </p>
      ) : null}
      <div className="admin-tournament-grid">
        {tournaments.length ? tournaments.map((tournament) => (
          <TournamentRow
            key={tournament.slug}
            slug={tournament.slug}
            title={tournament.title}
            note={tournament.featured ? "On the home page" : "Hidden from the home page"}
            game={getGame(tournament.game).name}
            gameId={tournament.game}
            bannerUrl={tournament.bannerUrl}
            status={statusLabel[tournament.status]}
            starts={tournament.startDate}
            teams={`${tournament.teams.length} / ${tournament.teamLimit}`}
            entryLabel={tournament.teamType === "solo" ? "Players" : "Teams"}
          />
        )) : (
          <p className="admin-tournament-empty">No tournaments yet.</p>
        )}
      </div>
    </AdminShell>
  );
}
