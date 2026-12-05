import { readFileSync } from "node:fs";
import { join } from "node:path";
import Link from "next/link";
import { AdminShell } from "@/components/admin-shell";
import { TournamentRow } from "@/components/admin/tournament-row";
import { getGame } from "@/lib/data/games";
import { statusLabel } from "@/lib/labels";
import { listTournaments, tournamentsReady } from "@/lib/tournaments/store";

const setupSql = readFileSync(join(process.cwd(), "supabase/migrations/20261204100000_core.sql"), "utf8");

export default async function AdminTournamentsPage() {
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

  const tournaments = await listTournaments();

  return (
    <AdminShell active="Tournaments">
      <div className="admin-heading">
        <div>
          <div className="eyebrow">Organizer tools</div>
          <h1>Tournaments</h1>
          <p>Select a tournament to manage its sections.</p>
        </div>
        <Link className="btn btn-primary" href="/admin/tournaments/new">
          New tournament
        </Link>
      </div>
      <section className="card table-card">
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Tournament</th>
                <th>Game</th>
                <th>Status</th>
                <th>Starts</th>
                <th>Teams</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {tournaments.length ? (
                tournaments.map((tournament) => (
                  <TournamentRow
                    key={tournament.slug}
                    slug={tournament.slug}
                    title={tournament.title}
                    note={tournament.featured ? "On the home page" : "Hidden from the home page"}
                    game={getGame(tournament.game).name}
                    status={statusLabel[tournament.status]}
                    starts={tournament.startDate}
                    teams={`${tournament.teams.length} / ${tournament.teamLimit}`}
                  />
                ))
              ) : (
                <tr>
                  <td colSpan={6}>No tournaments yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </AdminShell>
  );
}
