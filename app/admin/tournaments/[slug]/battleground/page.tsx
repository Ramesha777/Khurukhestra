import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createGroupAction, createMatchAction, createStageAction, deleteMatchAction, removeTeamFromGroup, saveRosterAction } from "@/app/admin/battleground/actions";
import { AdminShell } from "@/components/admin-shell";
import { AssignGroupForm } from "@/components/admin/assign-group-form";
import { BattlegroundNav } from "@/components/admin/battleground-nav";
import { AdminNote, ConfirmSubmit } from "@/components/admin/confirm-submit";
import { isVerifiedTeam } from "@/lib/battleground/assign-group";
import { battlegroundSetupSql, loadBattleground, matchScheduleSql, placeableEntrants } from "@/lib/battleground/queries";
import { isBattlegroundFormat } from "@/lib/labels";
import { findTournament, tournamentsReady } from "@/lib/tournaments/store";

const errors: Record<string, string> = {
  stage: "Enter a stage name of at least 2 characters.",
  group: "Enter a group name of at least 2 characters.",
  roster: "Choose at least one approved team.",
  unverified: "Only a confirmed or checked-in team can join a group. Approve the registration in Participants first.",
  assigned: "That team is already in a group. A team can be in one group only.",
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
  searchParams: Promise<{ error?: string; assignError?: string; assigned?: string; removed?: string }>;
}) {
  if (!(await tournamentsReady())) redirect("/admin/tournaments");
  const { slug } = await params;
  const { error, assignError, assigned, removed } = await searchParams;
  const tournament = await findTournament(slug);
  if (!tournament) notFound();
  if (!isBattlegroundFormat(tournament.format)) redirect(`/admin/tournaments/${slug}`);
  const board = await loadBattleground(tournament);
  const approved = placeableEntrants(tournament);
  const names = new Map(board.entrants.map((team) => [team.id, team.name]));

  return (
    <AdminShell active="Tournaments">
      <div className="admin-heading">
        <div>
          <div className="eyebrow">Battleground</div>
          <h1>{tournament.title}</h1>
          <p>Assign approved teams, then schedule lobby matches.</p>
        </div>
        <Link className="btn" href={`/admin/tournaments/${slug}`}>
          Back to event
        </Link>
      </div>
      <BattlegroundNav slug={slug} current="Lobbies" />
      {error && errors[error] ? <AdminNote>{errors[error]}</AdminNote> : null}
      {!board.ready ? (
        <section className="card">
          <h2 className="text-lg font-semibold text-white">Create the battleground tables</h2>
          <p className="mt-2 mb-4 text-xs text-zinc-500">Run the setup SQL once in Supabase.</p>
          <pre className="overflow-x-auto text-xs text-zinc-300">{battlegroundSetupSql()}</pre>
        </section>
      ) : (
        <div className="space-y-4">
          <section className="card">
            <h2 className="text-lg font-semibold text-white">Add a stage</h2>
            <form action={createStageAction} className="mt-3 flex flex-wrap gap-2">
              <input type="hidden" name="tournamentId" value={slug} />
              <input name="name" placeholder="Group stage" className="h-10 rounded-md border border-white/15 bg-transparent px-3 text-sm text-white" required />
              <button className="btn btn-primary">Add stage</button>
            </form>
            <p className="mt-3 text-sm text-zinc-400">
              {approved.length
                ? `${approved.length} approved ${approved.length === 1 ? "team" : "teams"} can be placed. Pending, disqualified, and registrations you have not approved stay out.`
                : "No approved teams yet. Open Participants and approve a registration before building a group."}
              {" "}
              <Link className="text-red-300 underline" href={`/admin/tournaments/${slug}?section=participants`}>
                Participants
              </Link>
            </p>
          </section>
          <AssignGroupForm
            slug={slug}
            verified={approved}
            blocked={tournament.teams.filter((team) => !isVerifiedTeam(team.status)).map((team) => ({ id: team.id, name: team.name, status: team.status }))}
            groups={board.stages.flatMap((stage) => stage.groups.map((group) => ({ id: group.id, label: `${stage.name} · ${group.name}`, teamIds: group.teamIds })))}
            returnTo={`/admin/tournaments/${slug}/battleground`}
            error={assignError}
            assigned={assigned === "1"}
          />
          {removed === "1" ? <p className="text-sm text-emerald-300">That team was removed from the group and is still registered.</p> : null}
          {board.ready && !board.scheduleReady ? (
            <section className="card">
              <h2 className="text-lg font-semibold text-white">Add match dates</h2>
              <p className="mt-2 mb-3 text-xs text-zinc-500">Run this update once to enable match dates and room IDs.</p>
              <pre className="overflow-x-auto text-xs text-zinc-300">{matchScheduleSql()}</pre>
            </section>
          ) : null}
          {board.stages.map((stage) => (
            <section key={stage.id} className="card space-y-4">
              <h2 className="text-lg font-semibold text-white">{stage.name}</h2>
              <form action={createGroupAction} className="flex flex-wrap gap-2">
                <input type="hidden" name="tournamentId" value={slug} />
                <input type="hidden" name="stageId" value={stage.id} />
                <input name="name" placeholder="Group A" className="h-10 rounded-md border border-white/15 bg-transparent px-3 text-sm text-white" required />
                <button className="btn">Add group</button>
              </form>
              {stage.groups.map((group) => {
                const placed = new Set(board.stages.flatMap((item) => item.groups.flatMap((entry) => entry.teamIds)));
                const openTeams = approved.filter((team) => !placed.has(team.id));
                const leftover = group.teamIds.filter((id) => !approved.some((team) => team.id === id));
                return (
                  <article key={group.id} className="rounded-xl border border-white/10 p-3">
                    <h3 className="font-medium text-white">{group.name}</h3>
                    {group.teamIds.length ? (
                      <ul className="mt-2 space-y-2">
                        {group.teamIds.map((id) => {
                          const name = names.get(id) ?? "Removed team";
                          return (
                            <li key={id} className="flex flex-wrap items-center justify-between gap-2 text-sm text-zinc-200">
                              <span>{name}</span>
                              <ConfirmSubmit
                                action={removeTeamFromGroup}
                                fields={{ tournamentId: slug, groupId: group.id, teamId: id, returnTo: `/admin/tournaments/${slug}/battleground` }}
                                label="Remove from group"
                                confirm={`Remove ${name} from ${group.name}? They stay registered.`}
                              />
                            </li>
                          );
                        })}
                      </ul>
                    ) : (
                      <p className="mt-1 text-sm text-zinc-400">No teams in this group yet. Select the approved teams that share its matches.</p>
                    )}
                    <form action={saveRosterAction} className="mt-3 space-y-3">
                      <input type="hidden" name="tournamentId" value={slug} />
                      <input type="hidden" name="groupId" value={group.id} />
                      {group.teamIds.map((id) => (
                        <input key={id} type="hidden" name="teamId" value={id} />
                      ))}
                      {openTeams.length ? (
                        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                          {openTeams.map((team) => (
                            <label key={team.id} className="flex items-center gap-2 text-sm text-zinc-200">
                              <input type="checkbox" name="teamId" value={team.id} />
                              {team.name}
                            </label>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-zinc-500">
                          {approved.length ? "Every other verified team is already in a group." : "Approve teams in Participants to fill this group."}
                        </p>
                      )}
                      {leftover.map((id) => (
                        <label key={id} className="flex items-center gap-2 text-sm text-amber-200">
                          <input type="checkbox" name="teamId" value={id} defaultChecked />
                          {names.get(id) ?? "Removed team"} is no longer approved. Uncheck and save to take them out.
                        </label>
                      ))}
                      <button className="btn" disabled={!approved.length && !leftover.length}>
                        Save group
                      </button>
                    </form>
                    <div className="mt-4 border-t border-white/10 pt-3">
                      <h4 className="text-sm font-medium text-white">Matches for this group</h4>
                      <ul className="mt-2 space-y-2">
                        {group.matches.map((match) => (
                          <li key={match.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                            <Link className="text-white hover:text-red-300" href={`/admin/tournaments/${slug}/battleground/matches/${match.id}`}>
                              Match {match.matchNumber}
                              {match.date ? ` · ${match.date}` : ""}
                              {match.time ? ` · ${match.time}` : ""}
                              {match.mapName ? ` · ${match.mapName}` : ""}
                              {match.roomId ? ` · Room ${match.roomId}` : ""} {match.posted ? "· posted" : "· open"}
                            </Link>
                            <ConfirmSubmit action={deleteMatchAction} label="Delete" confirm="Delete this match and its results?" fields={{ tournamentId: slug, matchId: match.id }} />
                          </li>
                        ))}
                      </ul>
                      {group.teamIds.length < 2 ? <p className="mt-2 text-sm text-zinc-500">Save at least two teams, then schedule the matches they play together.</p> : null}
                      {group.teamIds.length >= 2 ? (
                      <form action={createMatchAction} className="mt-3 flex flex-wrap gap-2">
                        <input type="hidden" name="tournamentId" value={slug} />
                        <input type="hidden" name="groupId" value={group.id} />
                        <input name="matchNumber" type="number" min={1} placeholder="Match #" aria-label={`Match number for ${group.name}`} className="h-10 w-28 rounded-md border border-white/15 bg-transparent px-3 text-sm text-white" required />
                        {board.scheduleReady ? (
                          <>
                            <input name="matchDate" type="date" aria-label={`Date for ${group.name}`} className="h-10 rounded-md border border-white/15 bg-transparent px-3 text-sm text-white" required />
                            <input name="matchTime" placeholder="6:00 PM" aria-label={`Time for ${group.name}`} className="h-10 w-28 rounded-md border border-white/15 bg-transparent px-3 text-sm text-white" />
                            <input name="roomId" placeholder="Room ID" aria-label={`Room ID for ${group.name}`} className="h-10 w-32 rounded-md border border-white/15 bg-transparent px-3 text-sm text-white" />
                          </>
                        ) : null}
                        <input name="mapName" placeholder="Map" aria-label={`Map for ${group.name}`} className="h-10 rounded-md border border-white/15 bg-transparent px-3 text-sm text-white" />
                        <button className="btn">Schedule match</button>
                      </form>
                      ) : null}
                    </div>
                  </article>
                );
              })}
            </section>
          ))}
        </div>
      )}
    </AdminShell>
  );
}
