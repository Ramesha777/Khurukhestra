"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { Search } from "lucide-react";
import { setRegistrationStatusAction } from "@/app/admin/tournaments/section-actions";
import { useNotice } from "@/components/notice-popup";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { RegistrationRecord } from "@/lib/admin/registrations";
import { paymentMethodLabels } from "@/lib/payment-settings";
import { teamStatusLabel, teamStatusTone } from "@/lib/labels";
import { teamStatuses } from "@/lib/tournaments/sections";
import type { TeamStatus } from "@/lib/types";

function deskNumber(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("977")) return digits;
  if (digits.startsWith("0")) return `977${digits.slice(1)}`;
  return `977${digits}`;
}

function statusMessage(row: RegistrationRecord) {
  const who = row.captain || row.teamName;
  if (row.teamStatus === "confirmed") return `Hello ${who}, ${row.teamName} is confirmed for ${row.tournament}.`;
  if (row.teamStatus === "checked-in") return `Hello ${who}, ${row.teamName} is checked in for ${row.tournament}.`;
  if (row.teamStatus === "disqualified") return `Hello ${who}, ${row.teamName} has been disqualified from ${row.tournament}. Reply if this needs a review.`;
  return `Hello ${who}, ${row.teamName} is pending for ${row.tournament}. Reply with the payment transaction ID so the desk can confirm the slot.`;
}

function StatusPill({ status }: { status: TeamStatus }) {
  return <span className={`inline-flex rounded-full border px-2 py-0.5 text-xs ${teamStatusTone[status]}`}>{teamStatusLabel[status]}</span>;
}

function ProofPreview({ title, url }: { title: string; url: string }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">
      <h3 className="px-4 py-3 text-sm font-medium text-zinc-200">{title}</h3>
      {url ? (
        <a href={url} target="_blank" rel="noreferrer" className="block">
          <img src={url} alt={title} className="max-h-72 w-full bg-black/30 object-contain" />
          <span className="block px-4 py-2 text-xs text-zinc-500">Open full image</span>
        </a>
      ) : (
        <div className="grid min-h-36 place-items-center border-t border-white/10 px-4 text-sm text-zinc-500">No image uploaded</div>
      )}
    </div>
  );
}

const statusErrors: Record<string, string> = {
  status: "Choose a valid status.",
  missing: "That registration could not be found. Reload the page.",
  duplicate: "A participant with that team name is already on the tournament.",
  full: "Every slot is taken. Raise the team limit or remove a participant first.",
  save: "The status could not be saved.",
};

function StatusSelect({
  row,
  onSaved,
}: {
  row: RegistrationRecord;
  onSaved: (status: TeamStatus, approved: boolean) => void;
}) {
  const { showSuccess } = useNotice();
  const [value, setValue] = useState(row.teamStatus);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    setValue(row.teamStatus);
  }, [row.id, row.teamStatus]);

  return (
    <label className="block text-sm text-zinc-400">
      Registration status
      <select
        className="mt-2 h-11 w-full rounded-md border border-white/15 bg-transparent px-3 text-sm text-white"
        aria-label={`Registration status for ${row.teamName}`}
        value={value}
        disabled={pending || !row.tournamentSlug}
        onChange={(event) => {
          const next = event.target.value as TeamStatus;
          const previous = value;
          setValue(next);
          setError("");
          startTransition(async () => {
            const result = await setRegistrationStatusAction(row.tournamentSlug, row.id, next);
            if (result.error) {
              setValue(previous);
              setError(statusErrors[result.error] ?? statusErrors.save);
              return;
            }
            onSaved(next, next === "pending" ? row.approved : true);
            showSuccess(`${row.teamName} is now ${teamStatusLabel[next]}.`, "Status updated");
          });
        }}
      >
        {teamStatuses.map((status) => (
          <option key={status} value={status}>
            {teamStatusLabel[status]}
          </option>
        ))}
      </select>
      {error ? <span className="mt-2 block text-sm text-red-300">{error}</span> : null}
    </label>
  );
}

export function RegistrationTable({ rows, returnTo }: { rows: RegistrationRecord[]; returnTo: string }) {
  const [query, setQuery] = useState("");
  const [tournament, setTournament] = useState("All tournaments");
  const [selected, setSelected] = useState<RegistrationRecord | null>(null);
  useEffect(() => {
    setSelected((current) => (current ? rows.find((row) => row.id === current.id) ?? current : current));
  }, [rows]);
  const tournaments = useMemo(() => ["All tournaments", ...new Set(rows.map((row) => row.tournament))], [rows]);
  const found = rows.filter((row) => {
    const roster = row.members.flatMap((member) => [member.name, member.playerId]);
    const haystack = [row.teamName, row.captain, row.email, row.phone, row.tournament, row.transactionId, ...roster].join(" ").toLowerCase();
    const matchesQuery = haystack.includes(query.trim().toLowerCase());
    const matchesTournament = tournament === "All tournaments" || row.tournament === tournament;
    return matchesQuery && matchesTournament;
  });
  const message = selected ? statusMessage(selected) : "";
  const phone = selected ? deskNumber(selected.phone) : "";
  const whatsapp = selected ? `https://wa.me/${phone}?text=${encodeURIComponent(message)}` : "";
  const sms = selected ? `sms:+${phone}?&body=${encodeURIComponent(message)}` : "";
  const email = selected
    ? `mailto:${selected.email}?subject=${encodeURIComponent(`${selected.tournament} · ${selected.teamName}`)}&body=${encodeURIComponent(message)}`
    : "";

  return (
    <section className="card table-card">
      <div className="admin-tools">
        <div style={{ position: "relative", flex: 1 }}>
          <Search size={13} style={{ position: "absolute", left: 9, top: 9, color: "#838a9c" }} />
          <input
            placeholder="Search teams"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            style={{ width: "100%", paddingLeft: 28 }}
            aria-label="Search registered teams"
          />
        </div>
        <select value={tournament} onChange={(event) => setTournament(event.target.value)} aria-label="Filter by tournament">
          {tournaments.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </div>
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>Team</th>
              <th>Tournament</th>
              <th>Submitted</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {found.length ? (
              found.map((row) => (
                <tr
                  key={row.id}
                  className="cursor-pointer hover:bg-white/[0.03]"
                  tabIndex={0}
                  aria-label={`Open ${row.teamName}`}
                  onClick={() => setSelected(row)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setSelected(row);
                    }
                  }}
                >
                  <td>
                    <div className="team">
                      <span className="team-mark" aria-hidden="true">
                        {row.mark}
                      </span>
                      <span>{row.teamName}</span>
                    </div>
                  </td>
                  <td>{row.tournament}</td>
                  <td>{row.submitted}</td>
                  <td>
                    <StatusPill status={row.teamStatus} />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4}>No teams have registered yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-4xl">
          {selected ? (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-4 pr-8 font-heading text-2xl text-white">
                  <span className="grid size-16 place-items-center rounded-2xl bg-red-600 text-lg font-extrabold text-white" aria-hidden="true">
                    {selected.mark}
                  </span>
                  {selected.teamName}
                </DialogTitle>
                <DialogDescription className="text-base">
                  {selected.tournament} · submitted {selected.submitted}
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
                <div className="space-y-5">
                  <StatusSelect
                    row={selected}
                    onSaved={(status, approved) => setSelected((current) => (current ? { ...current, teamStatus: status, approved } : current))}
                  />
                  <dl className="grid gap-3 text-sm">
                    <div>
                      <dt className="text-zinc-500">Captain</dt>
                      <dd className="mt-1 text-base text-white">{selected.captain}</dd>
                    </div>
                    <div>
                      <dt className="text-zinc-500">Phone</dt>
                      <dd className="mt-1 text-base text-white">
                        <a href={`tel:${selected.phone}`}>{selected.phone}</a>
                      </dd>
                    </div>
                    <div>
                      <dt className="text-zinc-500">Email</dt>
                      <dd className="mt-1 break-all text-base text-white">
                        <a href={`mailto:${selected.email}`}>{selected.email}</a>
                      </dd>
                    </div>
                    <div>
                      <dt className="text-zinc-500">Payment method</dt>
                      <dd className="mt-1 text-base text-white">
                        {selected.paymentMethod ? paymentMethodLabels[selected.paymentMethod] : "Not recorded"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-zinc-500">Transaction ID</dt>
                      <dd className="mt-1 text-base text-white">{selected.transactionId || "Not provided"}</dd>
                    </div>
                    <div>
                      <dt className="text-zinc-500">{selected.teamType === "solo" ? "Player" : "Team roster"}</dt>
                      {selected.members.length ? (
                        <dd className="mt-2 space-y-2">
                          {selected.members.map((member, index) => (
                            <div key={`${member.playerId}-${index}`} className="rounded-lg border border-white/10 px-3 py-2 text-sm">
                              <span className="text-white">{member.name}</span>
                              <span className="ml-2 text-zinc-500">ID: {member.playerId}</span>
                              {index === 0 && selected.teamType !== "solo" ? <span className="ml-2 text-xs text-red-300">Captain</span> : null}
                            </div>
                          ))}
                        </dd>
                      ) : <dd className="mt-1 text-sm text-zinc-500">No player details were recorded.</dd>}
                    </div>
                  </dl>
                  <p className="text-sm leading-relaxed text-zinc-400">{message}</p>
                  <div className="flex flex-wrap gap-2">
                    <a className="btn btn-primary" href={whatsapp} target="_blank" rel="noreferrer">
                      WhatsApp
                    </a>
                    <a className="btn" href={sms}>
                      SMS
                    </a>
                    <a className="btn" href={email}>
                      Email
                    </a>
                  </div>
                </div>
                <div className="grid gap-4">
                  <ProofPreview title="Team / player logo" url={selected.teamLogoUrl} />
                  <ProofPreview title="Payment screenshot" url={selected.paymentScreenshotUrl} />
                </div>
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </section>
  );
}
