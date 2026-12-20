"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { reviewRegistrationFeeAction } from "@/app/admin/payments/actions";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useNotice } from "@/components/notice-popup";
import type { RegistrationRecord } from "@/lib/admin/registrations";
import { formatNpr } from "@/lib/format";

export function FeeReview({ rows }: { rows: RegistrationRecord[] }) {
  const router = useRouter();
  const { showSuccess } = useNotice();
  const [pendingId, setPendingId] = useState("");
  const [error, setError] = useState("");
  const [choice, setChoice] = useState<{ id: string; decision: "accepted" | "rejected"; team: string } | null>(null);
  const queue = rows.filter((row) => row.teamStatus === "pending" && row.feeStatus !== "rejected" && (row.transactionId || row.paymentScreenshotUrl));

  async function review(id: string, decision: "accepted" | "rejected", team: string) {
    setPendingId(id);
    setError("");
    const result = await reviewRegistrationFeeAction(id, decision);
    setPendingId("");
    if (result.error) {
      setError(result.error);
      return;
    }
    setChoice(null);
    showSuccess(
      decision === "accepted" ? `${team} is on the roster.` : `${team}'s fee was rejected.`,
      decision === "accepted" ? "Fee confirmed" : "Fee rejected",
    );
    router.refresh();
  }

  return (
    <section className="card mt-4">
      <h2 className="text-lg font-semibold text-white">Fee review</h2>
      <p className="mt-1 text-sm text-zinc-400">Confirm a proof to put the team on the roster. Reject it when the screenshot or transaction ID does not match.</p>
      {error ? <p className="mt-3 text-sm text-red-300">{error}</p> : null}
      {queue.length === 0 ? <p className="mt-4 text-sm text-zinc-500">No payment proofs are waiting.</p> : null}
      <div className="mt-4 grid gap-3">
        {queue.map((row) => (
          <article key={row.id} className="grid gap-3 rounded-xl border border-white/10 p-3 sm:grid-cols-[120px_minmax(0,1fr)_auto] sm:items-center">
            {row.paymentScreenshotUrl ? (
              <a href={row.paymentScreenshotUrl} target="_blank" rel="noreferrer">
                <img src={row.paymentScreenshotUrl} alt="" className="h-24 w-full rounded-lg object-cover" />
              </a>
            ) : (
              <div className="grid h-24 place-items-center rounded-lg bg-white/5 text-xs text-zinc-500">No screenshot</div>
            )}
            <div className="min-w-0">
              <p className="truncate font-medium text-white">{row.teamName}</p>
              <p className="truncate text-sm text-zinc-400">{row.tournament} · {formatNpr(row.feeAmount)} · {row.paymentMethod || "Payment"}</p>
              <p className="mt-1 font-mono text-xs text-zinc-300">{row.transactionId || "No transaction ID"}</p>
            </div>
            <div className="flex gap-2">
              <button type="button" className="btn btn-primary" disabled={pendingId === row.id} onClick={() => setChoice({ id: row.id, decision: "accepted", team: row.teamName })}>
                Confirm
              </button>
              <button type="button" className="btn" disabled={pendingId === row.id} onClick={() => setChoice({ id: row.id, decision: "rejected", team: row.teamName })}>
                Reject
              </button>
            </div>
          </article>
        ))}
      </div>
      <ConfirmDialog
        open={choice !== null}
        onOpenChange={(open) => { if (!open && !pendingId) setChoice(null); }}
        title={choice?.decision === "rejected" ? "Reject this fee?" : "Confirm this fee?"}
        description={choice ? (choice.decision === "rejected" ? `${choice.team} stays off the roster until a matching proof is confirmed.` : `${choice.team} will be added to the tournament roster.`) : ""}
        confirmLabel={choice?.decision === "rejected" ? "Reject fee" : "Confirm fee"}
        tone={choice?.decision === "rejected" ? "danger" : "default"}
        pending={Boolean(pendingId)}
        onConfirm={() => { if (choice) void review(choice.id, choice.decision, choice.team); }}
      />
    </section>
  );
}
