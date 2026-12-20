"use client";

import { useState } from "react";
import Link from "next/link";
import { useActionState } from "react";
import { saveGroupScheduleAction, type ActionState } from "@/app/admin/battleground/actions";
import { SuccessNotice } from "@/components/notice-popup";

const initial: ActionState = { error: "", ok: false };

type MatchRow = {
  key: string;
  id: string;
  matchNumber: string;
  date: string;
  time: string;
  mapName: string;
  roomId: string;
  posted: boolean;
};

type GroupOption = {
  id: string;
  label: string;
  teamCount: number;
  matches: MatchRow[];
};

export function GroupScheduleEditor({
  slug,
  startDate,
  scheduleReady,
  ready,
  groups,
}: {
  slug: string;
  startDate: string;
  scheduleReady: boolean;
  ready: boolean;
  groups: GroupOption[];
}) {
  const [groupId, setGroupId] = useState(groups[0]?.id ?? "");
  const [rowsByGroup, setRowsByGroup] = useState<Record<string, MatchRow[]>>(() => Object.fromEntries(groups.map((group) => [group.id, group.matches])));
  const [state, action, pending] = useActionState(saveGroupScheduleAction, initial);
  const selected = groups.find((group) => group.id === groupId) ?? groups[0];
  const rows = selected ? rowsByGroup[selected.id] ?? [] : [];

  function updateRows(next: MatchRow[]) {
    if (!selected) return;
    setRowsByGroup((current) => ({ ...current, [selected.id]: next }));
  }

  return (
    <section className="card mt-4 space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-white">Schedule</h2>
        <p className="mt-1 text-sm text-zinc-400">Pick a group from Participants, then set the date and time for each match that group plays.</p>
      </div>
      {!ready ? (
        <p className="text-sm text-zinc-400">
          The battleground tables are not ready yet. Open{" "}
          <Link className="text-red-300 underline" href={`/admin/tournaments/${slug}/battleground`}>Lobbies</Link>
          {" "}and run the setup shown there, then come back to pick a group.
        </p>
      ) : groups.length ? (
        <form action={action} className="space-y-4">
          <input type="hidden" name="tournamentId" value={slug} />
          <label className="block max-w-md text-sm text-zinc-300">
            Group
            <select
              name="groupId"
              value={selected?.id ?? ""}
              onChange={(event) => setGroupId(event.target.value)}
              className="mt-1 h-10 w-full rounded-md border border-white/15 bg-transparent px-3 text-sm text-white"
            >
              {groups.map((group) => (
                <option key={group.id} value={group.id}>
                  {group.label} · {group.teamCount} {group.teamCount === 1 ? "team" : "teams"}
                </option>
              ))}
            </select>
          </label>
          {selected && selected.teamCount < 2 ? <p className="text-sm text-amber-200">Add at least two teams to this group on Participants before saving a match.</p> : null}
          <div className="space-y-3">
            {rows.map((match) => (
              <div key={match.key} className="grid items-end gap-2 rounded-xl border border-white/10 p-3 sm:grid-cols-2 xl:grid-cols-[100px_160px_120px_1fr_140px_auto]">
                <input type="hidden" name="matchId" value={match.id} />
                <label className="text-sm text-zinc-300">
                  Match
                  <input name="matchNumber" type="number" min={1} value={match.matchNumber} onChange={(event) => patch(match.key, { matchNumber: event.target.value })} className="mt-1 h-10 w-full rounded-md border border-white/15 bg-transparent px-3 text-sm text-white" required />
                </label>
                <label className="text-sm text-zinc-300">
                  Date
                  <input name="matchDate" type="date" value={match.date} onChange={(event) => patch(match.key, { date: event.target.value })} className="mt-1 h-10 w-full rounded-md border border-white/15 bg-transparent px-3 text-sm text-white" required={scheduleReady} />
                </label>
                <label className="text-sm text-zinc-300">
                  Time
                  <input name="matchTime" value={match.time} placeholder="6:00 PM" onChange={(event) => patch(match.key, { time: event.target.value })} className="mt-1 h-10 w-full rounded-md border border-white/15 bg-transparent px-3 text-sm text-white" />
                </label>
                <label className="text-sm text-zinc-300">
                  Map
                  <input name="mapName" value={match.mapName} onChange={(event) => patch(match.key, { mapName: event.target.value })} className="mt-1 h-10 w-full rounded-md border border-white/15 bg-transparent px-3 text-sm text-white" />
                </label>
                <label className="text-sm text-zinc-300">
                  Room ID
                  <input name="roomId" value={match.roomId} onChange={(event) => patch(match.key, { roomId: event.target.value })} className="mt-1 h-10 w-full rounded-md border border-white/15 bg-transparent px-3 text-sm text-white" />
                </label>
                <button type="button" className="btn" disabled={match.posted} onClick={() => updateRows(rows.filter((item) => item.key !== match.key))}>
                  {match.posted ? "Scored" : "Remove"}
                </button>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="btn"
              onClick={() => updateRows([...rows, { key: crypto.randomUUID(), id: "", matchNumber: String(rows.length + 1), date: rows.at(-1)?.date || startDate, time: "", mapName: "", roomId: "", posted: false }])}
            >
              Add match
            </button>
            <button className="btn btn-primary" disabled={pending || !selected || selected.teamCount < 2 || !rows.length}>
              {pending ? "Saving…" : "Save schedule"}
            </button>
          </div>
          {state.error ? <p className="text-sm text-red-300">{state.error}</p> : null}
          <SuccessNotice active={state.ok && !pending} title="Schedule saved" message="Those match times are on the public Schedule tab. Scores for them are entered on Lobbies." />
        </form>
      ) : (
        <p className="text-sm text-zinc-400">
          Group the teams on{" "}
          <Link className="text-red-300 underline" href={`/admin/tournaments/${slug}?section=participants`}>Participants</Link>
          {" "}first. The groups you make there show up in this list.
        </p>
      )}
    </section>
  );

  function patch(key: string, value: Partial<MatchRow>) {
    updateRows(rows.map((match) => (match.key === key ? { ...match, ...value } : match)));
  }
}
