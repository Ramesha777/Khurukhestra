import { statusLabel, statusSolid, statusTone, teamStatusLabel, teamStatusTone } from "@/lib/labels";
import type { TeamStatus, TournamentStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

export function StatusBadge({
  status,
  solid = false,
  className,
}: {
  status: TournamentStatus;
  solid?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide",
        solid ? statusSolid[status] : cn("border", statusTone[status]),
        className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", solid ? "bg-white" : "bg-current")} aria-hidden />
      {statusLabel[status]}
    </span>
  );
}

export function TeamStatusBadge({ status }: { status: TeamStatus }) {
  return (
    <span className={cn("inline-flex rounded-full border px-2 py-0.5 text-[11px] font-medium", teamStatusTone[status])}>
      {teamStatusLabel[status]}
    </span>
  );
}
