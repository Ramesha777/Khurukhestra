import { approveRegistrationAction, removeParticipantAction } from "@/app/admin/tournaments/section-actions";
import { AssignGroupForm } from "@/components/admin/assign-group-form";
import { GroupRoster } from "@/components/admin/group-roster";
import { AdminNote, ConfirmSubmit } from "@/components/admin/confirm-submit";
import { listTournamentRegistrations } from "@/lib/admin/registrations";
import { isVerifiedTeam } from "@/lib/battleground/assign-group";
import { loadBattleground, placeableEntrants } from "@/lib/battleground/queries";
import { isBattlegroundFormat } from "@/lib/labels";
import type { Tournament } from "@/lib/types";
import { ParticipantStatus } from "./participant-status";

const errors: Record<string, string> = {
  missing: "That registration could not be found. Reload the page.",
  duplicate: "A participant with that team name is already approved.",
  full: "Every slot is taken. Raise the team limit in Overview or remove a participant first.",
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
  const registrations = await listTournamentRegistrations(tournament.slug);
  const approved = new Set(tournament.teams.map((team) => team.id));
  const full = tournament.teams.length >= tournament.teamLimit;
  const returnTo = `/admin/tournaments/${tournament.slug}?section=participants`;
  const board = isBattlegroundFormat(tournament.format) ? await loadBattleground(tournament) : null;

  return (
    <>
      {error && errors[error] ? <AdminNote>{errors[error]}</AdminNote> : null}
      <section className="card table-card mt-4">
        <h2 className="text-lg font-semibold text-white">Registrations</h2>
        <p className="mt-1 mb-3 text-xs text-zinc-500">{tournament.teams.length} of {tournament.teamLimit} slots filled.</p>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Team</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Submitted</th>
                <th>Approval</th>
              </tr>
            </thead>
            <tbody>
              {registrations.length ? (
                registrations.map((row) => (
                  <tr key={row.id}>
                    <td>
                      {row.teamName}
                      <small style={{ display: "block", fontSize: 8, color: "#81899e", fontWeight: 400 }}>Captain: {row.captain}</small>
                    </td>
                    <td>
                      <a href={`mailto:${row.email}`}>{row.email}</a>
                    </td>
                    <td>
                      <a href={`tel:${row.phone}`}>{row.phone}</a>
                    </td>
                    <td>{row.submitted}</td>
                    <td>
                      {approved.has(`reg-${row.id}`) ? (
                        <span className="text-sm text-emerald-300">Approved</span>
                      ) : (
                        <form action={approveRegistrationAction}>
                          <input type="hidden" name="slug" value={tournament.slug} />
                          <input type="hidden" name="registrationId" value={row.id} />
                          <input type="hidden" name="returnTo" value={returnTo} />
                          <button className="btn btn-primary" type="submit" disabled={full} title={full ? "Every slot is taken" : undefined}>
                            Approve
                          </button>
                        </form>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5}>No team has registered for this tournament yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
      <section className="card table-card mt-4">
        <h2 className="text-lg font-semibold text-white">Approved participants</h2>
        <p className="mt-1 mb-3 text-xs text-zinc-500">Approved teams appear on the public Participants tab.</p>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Team</th>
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
                        label="Remove registration"
                        confirm={`Remove ${team.name} from this tournament? Their registration returns to the list above.`}
                      />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4}>No participants yet. Approve a registration above.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
      {board?.ready ? (
        <GroupRoster
          slug={tournament.slug}
          returnTo={returnTo}
          stages={board.stages}
          names={new Map(tournament.teams.map((team) => [team.id, team.name]))}
          removed={removed}
          error={assignError}
        />
      ) : null}
      {board?.ready ? (
        <AssignGroupForm
          slug={tournament.slug}
          verified={placeableEntrants(tournament)}
          blocked={tournament.teams.filter((team) => !isVerifiedTeam(team.status)).map((team) => ({ id: team.id, name: team.name, status: team.status }))}
          groups={board.stages.flatMap((stage) => stage.groups.map((group) => ({ id: group.id, label: `${stage.name} · ${group.name}`, teamIds: group.teamIds })))}
          returnTo={returnTo}
          error={assignError}
          assigned={assigned}
        />
      ) : null}
      {board && !board.ready ? (
        <section className="card mt-4">
          <h2 className="text-lg font-semibold text-white">Assign teams to a group</h2>
          <p className="mt-2 text-sm text-zinc-400">Create the battleground tables from the Lobbies page, then verified teams can be assigned to a group here.</p>
        </section>
      ) : null}
    </>
  );
}
