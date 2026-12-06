"use client";

import { useState } from "react";
import { assignTeamsToGroup } from "@/app/admin/battleground/actions";
import { AdminNote } from "@/components/admin/confirm-submit";
import type { TeamStatus } from "@/lib/types";

const errors: Record<string, string> = {
  few: "Select a team to add.",
  unverified: "A selected team is not verified. Nothing was assigned. Confirm or check in the team first.",
  assigned: "One of the selected teams is already in this stage. Nothing was assigned.",
  stage: "Enter a stage name of at least 2 characters.",
  group: "Choose an existing group, or enter a new group name.",
  duplicate: "That stage or group name is already used.",
  save: "The group could not be saved.",
};

const statusCopy: Record<TeamStatus, string> = {
  confirmed: "Confirmed",
  pending: "Pending",
  "checked-in": "Checked in",
  disqualified: "Disqualified",
};

export function AssignGroupForm({
  slug,
  verified,
  blocked,
  groups,
  returnTo,
  error,
  assigned,
}: {
  slug: string;
  verified: { id: string; name: string }[];
  blocked: { id: string; name: string; status: TeamStatus }[];
  groups: { id: string; stageId: string; label: string; teamIds: string[] }[];
  returnTo: string;
  error?: string;
  assigned?: boolean;
}) {
  const [groupId, setGroupId] = useState("");
  const selected = groups.find((group) => group.id === groupId);
  const placed = new Set(selected ? groups.filter((group) => group.stageId === selected.stageId).flatMap((group) => group.teamIds) : []);
  const available = verified.filter((team) => !placed.has(team.id));

  return (
    <section className="card mt-4">
      <h2 className="text-lg font-semibold text-white">Assign teams to a group</h2>
      <p className="mt-1 mb-3 text-xs text-zinc-500">Choose at least two confirmed or checked-in teams.</p>
      {assigned ? <p className="mb-4 text-sm text-emerald-300">The selected teams are in the group.</p> : null}
      {error && errors[error] ? <AdminNote>{errors[error]}</AdminNote> : null}
      <form action={assignTeamsToGroup} className="space-y-4">
        <input type="hidden" name="tournamentId" value={slug} />
        <input type="hidden" name="returnTo" value={returnTo} />
        <label className="block max-w-md text-sm text-zinc-300">
          Group
          <select
            name="groupId"
            value={groupId}
            onChange={(event) => setGroupId(event.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-white/15 bg-transparent px-3 text-sm text-white"
          >
            <option value="">Create a new group</option>
            {groups.map((group) => (
              <option key={group.id} value={group.id}>
                {group.label}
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
            <input
              name="stageName"
              placeholder="Group stage"
              aria-label="Stage name"
              className="h-10 rounded-md border border-white/15 bg-transparent px-3 text-sm text-white"
              required
            />
            <input
              name="groupName"
              placeholder="Group A"
              aria-label="New group name"
              className="h-10 rounded-md border border-white/15 bg-transparent px-3 text-sm text-white"
              required
            />
          </div>
        )}
        <fieldset>
          <legend className="text-sm font-medium text-white">Verified teams</legend>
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
              {verified.length ? "Every verified team is already in this stage." : "No verified teams yet. Approve a registration, then confirm or check in the team."}
            </p>
          )}
        </fieldset>
        {blocked.length ? (
          <div>
            <p className="text-sm font-medium text-white">Not verified</p>
            <ul className="mt-2 space-y-1 text-sm text-zinc-500">
              {blocked.map((team) => (
                <li key={team.id}>
                  {team.name} · {statusCopy[team.status]}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        <button className="btn btn-primary" disabled={Boolean(groupId) && available.length < 1}>
          {groupId ? "Add to group" : "Create group"}
        </button>
      </form>
    </section>
  );
}
