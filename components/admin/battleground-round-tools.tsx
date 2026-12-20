"use client";

import { useActionState } from "react";
import { advanceRoundAction, publishMvpAction, type ActionState, type AdvanceState } from "@/app/admin/battleground/actions";
import { SuccessNotice } from "@/components/notice-popup";

const initialAdvance: AdvanceState = { error: "", ok: false, ties: [] };
const initialPublish: ActionState = { error: "", ok: false };

export function AdvanceRoundForm({
  slug,
  stages,
}: {
  slug: string;
  stages: { id: string; name: string; groups: { name: string }[] }[];
}) {
  const [state, action, pending] = useActionState(advanceRoundAction, initialAdvance);

  return (
    <form action={action} className="space-y-3">
      <h2 className="text-lg font-semibold text-white">Move teams to the next round</h2>
      <p className="text-sm text-zinc-400">Take the same number of teams from every group in a finished stage and place them in one new group.</p>
      <input type="hidden" name="tournamentId" value={slug} />
      <div className="flex flex-wrap gap-2">
        <label className="text-sm text-zinc-300">
          Finished stage
          <select name="stageId" className="mt-1 block h-10 rounded-md border border-white/15 bg-transparent px-3 text-sm text-white" required>
            {stages.map((stage) => (
              <option key={stage.id} value={stage.id}>{stage.name}</option>
            ))}
          </select>
        </label>
        <label className="text-sm text-zinc-300">
          Teams from each group
          <input name="count" type="number" min={1} defaultValue={3} className="mt-1 block h-10 w-28 rounded-md border border-white/15 bg-transparent px-3 text-sm text-white" required />
        </label>
        <label className="text-sm text-zinc-300">
          Next stage
          <input name="nextStageName" defaultValue="Final" className="mt-1 block h-10 rounded-md border border-white/15 bg-transparent px-3 text-sm text-white" required />
        </label>
        <label className="text-sm text-zinc-300">
          Next group
          <input name="nextGroupName" defaultValue="Final lobby" className="mt-1 block h-10 rounded-md border border-white/15 bg-transparent px-3 text-sm text-white" required />
        </label>
      </div>
      {state.ties.map((tie) => (
        <fieldset key={tie.groupId} className="rounded-lg border border-amber-400/30 p-3">
          <legend className="px-1 text-sm text-amber-100">{tie.groupName}: choose {tie.slots} {tie.slots === 1 ? "team" : "teams"}</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {tie.teams.map((team) => (
              <label key={team.teamId} className="flex items-center gap-2 text-sm text-zinc-200">
                <input type="checkbox" name="pick" value={`${tie.groupId}|${team.teamId}`} />
                {team.teamName} · {team.totalPoints} pts · {team.kills} kills
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      {state.error ? <p className="text-sm text-red-300">{state.error}</p> : null}
      <SuccessNotice active={state.ok && !pending} title="Teams placed" message="The qualifying teams are in the next group. Schedule their matches from Lobbies." />
      <button className="btn btn-primary" disabled={pending || !stages.length}>{pending ? "Placing teams…" : "Place qualifying teams"}</button>
    </form>
  );
}

export function PublishMvpForm({ slug, published }: { slug: string; published: boolean }) {
  const [state, action, pending] = useActionState(publishMvpAction, initialPublish);

  return (
    <form action={action} className="space-y-3">
      <h2 className="text-lg font-semibold text-white">MVP</h2>
      <p className="text-sm text-zinc-400">Player kills are added from every posted match. Publish the list when you want it on the public Results tab.</p>
      <input type="hidden" name="tournamentId" value={slug} />
      <label className="flex items-center gap-2 text-sm text-zinc-200">
        <input type="checkbox" name="publishMvp" defaultChecked={published} />
        Show player kill totals on the public results
      </label>
      {state.error ? <p className="text-sm text-red-300">{state.error}</p> : null}
      <SuccessNotice active={state.ok && !pending} title="MVP choice saved" message="The public results page uses this choice." />
      <button className="btn" disabled={pending}>{pending ? "Saving…" : "Save MVP choice"}</button>
    </form>
  );
}
