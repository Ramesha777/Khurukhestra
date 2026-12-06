"use client";

import { useState } from "react";
import { assignTeamsToGroup, moveTeamToGroup, removeTeamFromGroup } from "@/app/admin/battleground/actions";
import { AdminNote } from "@/components/admin/confirm-submit";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { TeamStatus } from "@/lib/types";

const errors: Record<string, string> = {
  few: "Select a team to add.",
  unverified: "A selected team is not confirmed or checked in. Nothing was assigned.",
  assigned: "One of the selected teams is already in this stage. Nothing was assigned.",
  stage: "Enter a stage name of at least 2 characters.",
  group: "Choose a group, or enter a new group name.",
  duplicate: "That stage or group name is already used.",
  remove: "That team is not in this group.",
  save: "The group could not be saved.",
};

const statusCopy: Record<TeamStatus, string> = {
  confirmed: "Confirmed",
  pending: "Pending",
  "checked-in": "Checked in",
  disqualified: "Disqualified",
};

export function GroupTeamList({
  slug,
  verified,
  blocked,
  groups,
  names,
  returnTo,
  error,
  assigned,
  removed,
}: {
  slug: string;
  verified: { id: string; name: string }[];
  blocked: { id: string; name: string; status: TeamStatus }[];
  groups: { id: string; stageId: string; stageName: string; label: string; teamIds: string[] }[];
  names: Record<string, string>;
  returnTo: string;
  error?: string;
  assigned?: boolean;
  removed?: boolean;
}) {
  const stages = [...new Map(groups.map((group) => [group.stageId, group])).values()];
  const [groupId, setGroupId] = useState(groups[0]?.id ?? "");
  const [stagePick, setStagePick] = useState(stages[0]?.stageId ?? "");
  const selected = groups.find((group) => group.id === groupId);
  const activeStageId = groupId ? selected?.stageId : stagePick;
  const placed = new Set(activeStageId ? groups.filter((group) => group.stageId === activeStageId).flatMap((group) => group.teamIds) : []);
  const available = verified.filter((team) => !placed.has(team.id));
  const [picked, setPicked] = useState<{ groupId: string; teamId: string; name: string } | null>(null);
  const [destination, setDestination] = useState("");
  const pickedGroup = groups.find((group) => group.id === picked?.groupId);
  const otherGroups = groups.filter((group) => group.id !== picked?.groupId);

  function openTeam(groupIdToOpen: string, teamId: string, name: string) {
    setDestination(groups.find((group) => group.id !== groupIdToOpen)?.id ?? "");
    setPicked({ groupId: groupIdToOpen, teamId, name });
  }

  return (
    <section className="card mt-4">
      <h2 className="text-lg font-semibold text-white">Teams</h2>
      <p className="mt-1 mb-3 text-xs text-zinc-500">Open teams can join the group you pick. Click a team to remove it or move it to another group.</p>
      {assigned ? <p className="mb-3 text-sm text-emerald-300">The group is saved.</p> : null}
      {removed ? <p className="mb-3 text-sm text-emerald-300">That team was removed from the group and is still registered.</p> : null}
      {error && errors[error] ? <AdminNote>{errors[error]}</AdminNote> : null}

      <div className={`grid gap-3 ${groups.length > 1 ? "sm:grid-cols-2" : ""}`}>
        {groups.map((group) => (
          <article key={group.id} className="rounded-xl border border-white/10 bg-white/[0.02] p-3 transition duration-150 hover:-translate-y-1 hover:border-red-500/70">
            <h3 className="font-medium text-white">
              {group.label}
              <span className="ml-2 text-sm font-normal text-zinc-400">{group.teamIds.length} {group.teamIds.length === 1 ? "team" : "teams"}</span>
            </h3>
            {group.teamIds.length ? (
              <ul className="mt-1">
                {group.teamIds.map((teamId) => {
                  const name = names[teamId] ?? "Removed team";
                  return (
                    <li key={teamId}>
                      <button type="button" className="w-full cursor-pointer rounded px-1 py-0.5 text-left text-sm text-zinc-200 hover:bg-white/[0.06] hover:text-white" onClick={() => openTeam(group.id, teamId, name)}>
                        {name}
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-1 text-sm text-zinc-500">No teams in this group yet.</p>
            )}
          </article>
        ))}
      </div>
      <Dialog open={picked !== null} onOpenChange={(open) => { if (!open) setPicked(null); }}>
        <DialogContent className="bg-[#12151c] text-white">
          <DialogHeader>
            <DialogTitle>{picked?.name}</DialogTitle>
            <DialogDescription>{picked && pickedGroup ? `${picked.name} is in ${pickedGroup.label}. Remove them from this group, or move them to another one.` : ""}</DialogDescription>
          </DialogHeader>
          {picked ? (
            <div className="grid gap-3">
              <form action={removeTeamFromGroup}>
                <input type="hidden" name="tournamentId" value={slug} />
                <input type="hidden" name="groupId" value={picked.groupId} />
                <input type="hidden" name="teamId" value={picked.teamId} />
                <input type="hidden" name="returnTo" value={returnTo} />
                <button className="btn w-full">Remove from group</button>
              </form>
              <form action={moveTeamToGroup} className="grid gap-2">
                <input type="hidden" name="tournamentId" value={slug} />
                <input type="hidden" name="fromGroupId" value={picked.groupId} />
                <input type="hidden" name="teamId" value={picked.teamId} />
                <input type="hidden" name="returnTo" value={returnTo} />
                <label className="text-sm text-zinc-300">
                  Change group
                  <select name="toGroupId" value={destination} onChange={(event) => setDestination(event.target.value)} disabled={!otherGroups.length} className="mt-1 h-10 w-full rounded-md border border-white/15 bg-transparent px-3 text-sm text-white">
                    {otherGroups.length ? otherGroups.map((group) => (
                      <option key={group.id} value={group.id}>{group.label}</option>
                    )) : <option value="">No other group yet</option>}
                  </select>
                </label>
                <button className="btn btn-primary" disabled={!destination}>Change group</button>
              </form>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      <form action={assignTeamsToGroup} className="space-y-4">
        <input type="hidden" name="tournamentId" value={slug} />
        <input type="hidden" name="returnTo" value={returnTo} />
        <label className="block max-w-md text-sm text-zinc-300">
          Add open teams to
          <select
            name="groupId"
            value={groupId}
            onChange={(event) => setGroupId(event.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-white/15 bg-transparent px-3 text-sm text-white"
          >
            <option value="">A new group</option>
            {groups.map((group) => (
              <option key={group.id} value={group.id}>
                {group.label} · {group.teamIds.length} {group.teamIds.length === 1 ? "team" : "teams"}
              </option>
            ))}
          </select>
        </label>
        {groupId ? (
          <>
            <input type="hidden" name="stageName" value="" />
            <input type="hidden" name="groupName" value="" />
          </>
        ) : (
          <div className="flex flex-wrap gap-2">
            {stages.length ? (
              <label className="text-sm text-zinc-300">
                Stage
                <select name="stageId" value={stagePick} onChange={(event) => setStagePick(event.target.value)} className="mt-1 h-10 rounded-md border border-white/15 bg-transparent px-3 text-sm text-white">
                  {stages.map((stage) => (
                    <option key={stage.stageId} value={stage.stageId}>
                      {stage.stageName}
                    </option>
                  ))}
                  <option value="">A new stage</option>
                </select>
              </label>
            ) : null}
            {stagePick ? <input type="hidden" name="stageName" value="" /> : <input name="stageName" placeholder="Group stage" aria-label="Stage name" className="h-10 rounded-md border border-white/15 bg-transparent px-3 text-sm text-white" required />}
            <input name="groupName" placeholder="Group B" aria-label="New group name" className="h-10 rounded-md border border-white/15 bg-transparent px-3 text-sm text-white" required />
          </div>
        )}
        <fieldset>
          <legend className="text-sm font-medium text-white">Open teams</legend>
          {available.length ? (
            <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {available.map((team) => (
                <label key={team.id} className="flex items-center gap-2 text-sm text-zinc-200">
                  <input type="checkbox" name="teamId" value={team.id} />
                  {team.name}
                </label>
              ))}
            </div>
          ) : (
            <p className="mt-2 text-sm text-zinc-500">
              {verified.length
                ? groupId
                  ? "Every confirmed team is already in this stage."
                  : "Every confirmed team is already in this stage. Save the group, then click a team above to move them in."
                : "No confirmed teams yet. Confirm a registration before grouping."}
            </p>
          )}
        </fieldset>
        {blocked.length ? (
          <ul className="space-y-1 text-sm text-zinc-500">
            {blocked.map((team) => (
              <li key={team.id}>
                {team.name} · {statusCopy[team.status]}
              </li>
            ))}
          </ul>
        ) : null}
        <button className="btn btn-primary" disabled={Boolean(groupId) && available.length < 1}>
          {groupId ? "Add to group" : "Create group"}
        </button>
      </form>
    </section>
  );
}
