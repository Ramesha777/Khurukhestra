import { removeTeamFromGroup } from "@/app/admin/battleground/actions";
import { AdminNote, ConfirmSubmit } from "@/components/admin/confirm-submit";
import type { BattlegroundStageView } from "@/lib/battleground/types";

const errors: Record<string, string> = {
  remove: "That team is not in this group.",
  save: "The team could not be removed from the group.",
};

export function GroupRoster({
  slug,
  returnTo,
  stages,
  names,
  removed,
  error,
}: {
  slug: string;
  returnTo: string;
  stages: BattlegroundStageView[];
  names: Map<string, string>;
  removed?: boolean;
  error?: string;
}) {
  const groups = stages.flatMap((stage) => stage.groups.map((group) => ({ stage, group })));

  return (
    <section className="card mt-4">
      <h2 className="text-lg font-semibold text-white">Groups</h2>
      <p className="mt-1 mb-3 text-xs text-zinc-500">Removing a team here keeps its registration.</p>
      {removed ? <p className="mb-4 text-sm text-emerald-300">That team was removed from the group and is still registered.</p> : null}
      {error && errors[error] ? <AdminNote>{errors[error]}</AdminNote> : null}
      {groups.length ? (
        <div className="space-y-4">
          {groups.map(({ stage, group }) => (
            <article key={group.id} className="rounded-xl border border-white/10 p-3">
              <h3 className="font-medium text-white">
                {stage.name} · {group.name}
              </h3>
              {group.teamIds.length ? (
                <ul className="mt-3 space-y-2">
                  {group.teamIds.map((teamId) => {
                    const name = names.get(teamId) ?? "Removed team";
                    return (
                      <li key={teamId} className="flex flex-wrap items-center justify-between gap-2 text-sm text-zinc-200">
                        <span>{name}</span>
                        <ConfirmSubmit
                          action={removeTeamFromGroup}
                          fields={{ tournamentId: slug, groupId: group.id, teamId, returnTo }}
                          label="Remove from group"
                          confirm={`Remove ${name} from ${group.name}? They stay registered.`}
                        />
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-zinc-500">No teams in this group yet.</p>
              )}
            </article>
          ))}
        </div>
      ) : (
        <p className="text-sm text-zinc-500">No groups yet. Assign verified teams below.</p>
      )}
    </section>
  );
}
