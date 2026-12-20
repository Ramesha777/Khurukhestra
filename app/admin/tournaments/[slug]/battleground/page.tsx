import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AdminShell } from "@/components/admin-shell";
import { ScoreEntryList } from "@/components/admin/score-entry-list";
import { BattlegroundNav } from "@/components/admin/battleground-nav";
import { AdminNote } from "@/components/admin/confirm-submit";
import { FlashNotice } from "@/components/notice-popup";
import { battlegroundSetupSql, loadBattleground, matchScheduleSql } from "@/lib/battleground/queries";
import { isBattlegroundFormat } from "@/lib/labels";
import { requireTournamentManager } from "@/lib/organizers";
import { findTournament, tournamentsReady } from "@/lib/tournaments/store";

const errors: Record<string, string> = {
  stage: "Enter a stage name of at least 2 characters.",
  group: "Enter a group name of at least 2 characters.",
  roster: "Choose at least one approved team.",
  unverified: "Only a confirmed or checked-in team can join a group. Approve the registration in Participants first.",
  assigned: "That team is already in a group in this stage.",
  match: "Enter a match number of 1 or higher.",
  short: "Put at least two approved teams in the group before scheduling a match.",
  date: "Choose the date for this match.",
  columns: "Run the match schedule SQL below, then reload this page.",
  duplicate: "That name or match number is already used.",
  save: "The change could not be saved.",
};

export default async function BattlegroundStructurePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ error?: string; assignError?: string; assigned?: string; removed?: string; deletedMatch?: string }>;
}) {
  if (!(await tournamentsReady())) redirect("/admin/tournaments");
  const { slug } = await params;
  const { error, deletedMatch } = await searchParams;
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
          <h1>{tournament.title}</h1>
          <p>Enter the score for a match that is already grouped on Participants and dated on Schedule.</p>
        </div>
        <Link className="btn" href={`/admin/tournaments/${slug}`}>
          Back to event
        </Link>
      </div>
      <BattlegroundNav slug={slug} current="Lobbies" />
      {deletedMatch === "1" ? <FlashNotice title="Match deleted" message="That match and its results were removed." clear={["deletedMatch"]} search="deletedMatch=1" /> : null}
      {error && errors[error] ? <AdminNote>{errors[error]}</AdminNote> : null}
      {!board.ready ? (
        <section className="card">
          <h2 className="text-lg font-semibold text-white">Create the battleground tables</h2>
          <p className="mt-2 mb-4 text-xs text-zinc-500">Run the setup SQL once in Supabase.</p>
          <pre className="overflow-x-auto text-xs text-zinc-300">{battlegroundSetupSql()}</pre>
        </section>
      ) : (
        <div className="space-y-4">
          <ScoreEntryList slug={slug} board={board} />
          <p className="text-sm text-zinc-400">
            Change who is in a group on{" "}
            <Link className="text-red-300 underline" href={`/admin/tournaments/${slug}?section=participants`}>Participants</Link>
            . Change a match date or room on{" "}
            <Link className="text-red-300 underline" href={`/admin/tournaments/${slug}?section=schedule`}>Schedule</Link>.
          </p>
          {!board.scheduleReady ? (
            <section className="card">
              <h2 className="text-lg font-semibold text-white">Add match dates</h2>
              <p className="mt-2 mb-3 text-xs text-zinc-500">Run this update once so Schedule can store a date, time, and room ID.</p>
              <pre className="overflow-x-auto text-xs text-zinc-300">{matchScheduleSql()}</pre>
            </section>
          ) : null}
        </div>
      )}
    </AdminShell>
  );
}
