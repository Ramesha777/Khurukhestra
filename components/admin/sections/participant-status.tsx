"use client";

import { useState, useTransition } from "react";
import { setParticipantStatusAction } from "@/app/admin/tournaments/section-actions";
import { useNotice } from "@/components/notice-popup";
import { teamStatuses } from "@/lib/tournaments/sections";
import type { TeamStatus } from "@/lib/types";

const copy: Record<TeamStatus, string> = {
  confirmed: "Confirmed",
  pending: "Pending",
  "checked-in": "Checked in",
  disqualified: "Disqualified",
};

export function ParticipantStatus({ slug, teamId, name, status }: { slug: string; teamId: string; name: string; status: TeamStatus }) {
  const { showSuccess } = useNotice();
  const [value, setValue] = useState(status);
  const [pending, startTransition] = useTransition();

  return (
    <select
      className="h-9 rounded-md border border-white/15 bg-white/[0.03] px-2 text-sm text-white"
      aria-label={`Status for ${name}`}
      value={value}
      disabled={pending}
      onChange={(event) => {
        const next = event.target.value as TeamStatus;
        setValue(next);
        startTransition(async () => {
          await setParticipantStatusAction(slug, teamId, next);
          showSuccess(`${name} is now ${copy[next]}.`, "Status updated");
        });
      }}
    >
      {teamStatuses.map((item) => (
        <option key={item} value={item}>
          {copy[item]}
        </option>
      ))}
    </select>
  );
}
