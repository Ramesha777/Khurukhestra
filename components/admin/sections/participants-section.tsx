import { removeParticipantAction } from "@/app/admin/tournaments/section-actions";
import { GroupTeamList } from "@/components/admin/group-team-list";
import { AdminNote, ConfirmSubmit } from "@/components/admin/confirm-submit";
import { isVerifiedTeam } from "@/lib/battleground/assign-group";
import { loadBattleground, placeableEntrants } from "@/lib/battleground/queries";
import { isBattlegroundFormat } from "@/lib/labels";
import type { Tournament } from "@/lib/types";
import { ParticipantStatus } from "./participant-status";

const errors: Record<string, string> = {
  missing: "That registration could not be found. Reload the page.",
  save: "The change could not be saved. Try again.",
};

export async function ParticipantsSection({
  tournament,
  error,
  assignError,
  assigned,
  removed,
}: {
  tournament: Tournament;
  error?: string;
  assignError?: string;
  assigned?: boolean;
  removed?: boolean;
}) {
  const returnTo = `/admin/tournaments/${tournament.slug}?section=participants`;
  const battleground = isBattlegroundFormat(tournament.format);
  const board = battleground ? await loadBattleground(tournament) : null;
  const names = Object.fromEntries(tournament.teams.map((team) => [team.id, team.name]));

  if (battleground) {
    return (
      <>
        {error && errors[error] ? <AdminNote>{errors[error]}</AdminNote> : null}
        {board?.ready ? (
          <GroupTeamList
            slug={tournament.slug}
            verified={placeableEntrants(tournament).map((team) => ({ id: team.id, name: team.name }))}
            blocked={tournament.teams.filter((team) => !isVerifiedTeam(team.status)).map((team) => ({ id: team.id, name: team.name, status: team.status }))}
            groups={board.stages.flatMap((stage) => stage.groups.map((group) => ({ id: group.id, stageId: stage.id, stageName: stage.name, label: `${stage.name} · ${group.name}`, teamIds: group.teamIds })))}
            names={names}
            returnTo={returnTo}
            error={assignError}
            assigned={assigned}
            removed={removed}
          />
        ) : (
          <section className="card mt-4">
            <h2 className="text-lg font-semibold text-white">Teams</h2>
            <p className="mt-2 text-sm text-zinc-400">Create the battleground tables from the Lobbies page, then confirmed teams can be placed in a group here.</p>
          </section>
        )}
      </>
    );
  }

  return (
    <>
      {error && errors[error] ? <AdminNote>{errors[error]}</AdminNote> : null}
      <section className="card table-card mt-4">
        <h2 className="text-lg font-semibold text-white">{tournament.teamType === "solo" ? "Players" : "Teams"}</h2>
        <p className="mt-1 mb-3 text-xs text-zinc-500">These names appear on the public Participants tab.</p>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>{tournament.teamType === "solo" ? "Player" : "Team"}</th>
                <th>Captain</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {tournament.teams.length ? (
                tournament.teams.map((team) => (
                  <tr key={team.id}>
                    <td>{team.name}</td>
                    <td>{team.captain}</td>
                    <td>
                      <ParticipantStatus slug={tournament.slug} teamId={team.id} name={team.name} status={team.status} />
                    </td>
                    <td>
                      <ConfirmSubmit
                        action={removeParticipantAction}
                        fields={{ slug: tournament.slug, teamId: team.id, returnTo }}
                        label="Remove participant"
                        title={`Remove ${team.name}?`}
                        confirm="Their entry remains on the Registrations page."
                      />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4}>No participants yet. Confirm entries from the Registrations page.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
