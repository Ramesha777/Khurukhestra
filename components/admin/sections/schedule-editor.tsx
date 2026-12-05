"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { fieldClass } from "@/lib/styles";
import { matchStatuses } from "@/lib/tournaments/sections";
import type { ScheduleGroup, ScheduleMatch } from "@/lib/types";
import { EmptyRow, RemoveButton, SaveBar, SectionCard, labelClass, selectClass, useSectionSave } from "./shared";

type Match = { id: string; label: string; date: string; time: string; map: string; roomId: string; status: ScheduleMatch["status"] };
type Group = { key: string; name: string; matches: Match[] };

const statusCopy: Record<ScheduleMatch["status"], string> = { upcoming: "Upcoming", live: "Live", completed: "Completed" };

export function ScheduleEditor({ slug, groups, startDate }: { slug: string; groups: ScheduleGroup[]; startDate: string }) {
  const [rows, setRows] = useState<Group[]>(() =>
    groups.map((group, index) => ({
      key: `group-${index}`,
      name: group.name,
      matches: group.matches.map((match) => ({ ...match, map: match.map ?? "", roomId: match.roomId ?? "" })),
    })),
  );
  const form = useSectionSave(slug, "schedule");

  function change(next: (current: Group[]) => Group[]) {
    form.touch();
    setRows(next);
  }

  function updateMatch(groupKey: string, matchId: string, patch: Partial<Match>) {
    change((current) =>
      current.map((group) =>
        group.key === groupKey
          ? { ...group, matches: group.matches.map((match) => (match.id === matchId ? { ...match, ...patch } : match)) }
          : group,
      ),
    );
  }

  function addMatch(groupKey: string) {
    change((current) =>
      current.map((group) =>
        group.key === groupKey
          ? {
              ...group,
              matches: [
                ...group.matches,
                { id: crypto.randomUUID(), label: `Match ${group.matches.length + 1}`, date: group.matches.at(-1)?.date ?? startDate, time: "", map: "", roomId: "", status: "upcoming" },
              ],
            }
          : group,
      ),
    );
  }

  return (
    <SectionCard
      title="Schedule"
      description="Add groups and match times."
    >
      <div className="grid gap-4">
        {rows.length ? (
          rows.map((group) => (
            <div key={group.key} className="rounded-xl border border-white/10 bg-black/20 p-4">
              <div className="flex flex-wrap items-end gap-3">
                <label className={`${labelClass} min-w-48 flex-1`}>
                  Group name
                  <Input
                    className={fieldClass}
                    value={group.name}
                    placeholder="Group A"
                    onChange={(event) => change((current) => current.map((item) => (item.key === group.key ? { ...item, name: event.target.value } : item)))}
                  />
                </label>
                <button type="button" className="btn" onClick={() => addMatch(group.key)}>
                  Add match
                </button>
                <RemoveButton label={`Remove ${group.name || "group"}`} onClick={() => change((current) => current.filter((item) => item.key !== group.key))} />
              </div>
              <div className="mt-4 grid gap-3">
                {group.matches.length ? (
                  group.matches.map((match) => (
                    <div key={match.id} className="grid items-end gap-3 border-t border-white/10 pt-3 sm:grid-cols-2 xl:grid-cols-[1.3fr_150px_110px_1fr_1fr_130px_auto]">
                      <label className={labelClass}>
                        Match
                        <Input className={fieldClass} value={match.label} onChange={(event) => updateMatch(group.key, match.id, { label: event.target.value })} />
                      </label>
                      <label className={labelClass}>
                        Date
                        <Input className={fieldClass} type="date" value={match.date} onChange={(event) => updateMatch(group.key, match.id, { date: event.target.value })} />
                      </label>
                      <label className={labelClass}>
                        Time
                        <Input className={fieldClass} value={match.time} placeholder="6:00 PM" onChange={(event) => updateMatch(group.key, match.id, { time: event.target.value })} />
                      </label>
                      <label className={labelClass}>
                        Map or board
                        <Input className={fieldClass} value={match.map} placeholder="Erangel" onChange={(event) => updateMatch(group.key, match.id, { map: event.target.value })} />
                      </label>
                      <label className={labelClass}>
                        Room ID
                        <Input className={fieldClass} value={match.roomId} onChange={(event) => updateMatch(group.key, match.id, { roomId: event.target.value })} />
                      </label>
                      <label className={labelClass}>
                        Status
                        <select className={selectClass} value={match.status} onChange={(event) => updateMatch(group.key, match.id, { status: event.target.value as Match["status"] })}>
                          {matchStatuses.map((status) => (
                            <option key={status} value={status}>
                              {statusCopy[status]}
                            </option>
                          ))}
                        </select>
                      </label>
                      <RemoveButton
                        label={`Remove ${match.label || "match"}`}
                        onClick={() =>
                          change((current) =>
                            current.map((item) => (item.key === group.key ? { ...item, matches: item.matches.filter((entry) => entry.id !== match.id) } : item)),
                          )
                        }
                      />
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-zinc-500">No matches in this group yet.</p>
                )}
              </div>
            </div>
          ))
        ) : (
          <EmptyRow>No schedule yet. Add a group, then add its matches.</EmptyRow>
        )}
      </div>
      <SaveBar
        label="Save schedule"
        pending={form.pending}
        error={form.error}
        saved={form.saved}
        onSave={() => form.save(rows.map((group) => ({ name: group.name, matches: group.matches })))}
      >
        <button type="button" className="btn" onClick={() => change((current) => [...current, { key: crypto.randomUUID(), name: `Group ${String.fromCharCode(65 + (current.length % 26))}`, matches: [] }])}>
          Add group
        </button>
      </SaveBar>
    </SectionCard>
  );
}
