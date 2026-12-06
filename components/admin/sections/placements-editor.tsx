"use client";

import { useState } from "react";
import type { Placement, Team } from "@/lib/types";
import { EmptyRow, SaveBar, SectionCard, selectClass, useSectionSave } from "./shared";

const starter = ["Champion", "Runner-up", "Third"];

export function PlacementsEditor({ slug, teams, placements }: { slug: string; teams: Team[]; placements: Placement[] }) {
  const [rows, setRows] = useState(() => {
    const saved = placements.length ? placements : starter.map((place) => ({ place, teamId: "" }));
    return saved.map((row) => ({ place: row.place, teamId: row.teamId }));
  });
  const form = useSectionSave(slug, "placements");

  if (!teams.length) {
    return (
      <SectionCard title="Final placements" description="Choose who finished in each place. The public podium uses these names.">
        <EmptyRow>No participants yet.</EmptyRow>
      </SectionCard>
    );
  }

  return (
    <SectionCard title="Final placements" description="Choose who finished in each place. The public podium uses these names.">
      <div className="grid gap-3">
        {rows.map((row, index) => (
          <div key={`${row.place}-${index}`} className="grid gap-2 sm:grid-cols-[180px_minmax(0,1fr)]">
            <input
              className="h-11 rounded-md border border-white/15 bg-white/[0.03] px-3 text-sm text-white"
              value={row.place}
              aria-label={`Place ${index + 1}`}
              onChange={(event) => {
                form.touch();
                setRows((current) => current.map((item, itemIndex) => (itemIndex === index ? { ...item, place: event.target.value } : item)));
              }}
            />
            <select
              className={selectClass}
              value={row.teamId}
              aria-label={`Team for ${row.place || `place ${index + 1}`}`}
              onChange={(event) => {
                form.touch();
                setRows((current) => current.map((item, itemIndex) => (itemIndex === index ? { ...item, teamId: event.target.value } : item)));
              }}
            >
              <option value="">Not set</option>
              {teams.map((team) => (
                <option key={team.id} value={team.id}>
                  {team.name}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>
      <button
        type="button"
        className="mt-3 text-sm text-red-300"
        onClick={() => {
          form.touch();
          setRows((current) => [...current, { place: "", teamId: "" }]);
        }}
      >
        Add place
      </button>
      <SaveBar label="Save placements" pending={form.pending} error={form.error} saved={form.saved} onSave={() => form.save(rows.filter((row) => row.place.trim()))} />
    </SectionCard>
  );
}
