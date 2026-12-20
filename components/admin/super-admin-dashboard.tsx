import Link from "next/link";
import { ArrowUpRight, FileText, ShieldCheck, Users, Trophy, WalletCards, Clock3 } from "lucide-react";
import { AdminShell } from "@/components/admin-shell";
import { formatNpr } from "@/lib/format";
import { listAdminUsers } from "@/lib/admin-users";
import { listRegistrations } from "@/lib/admin/registrations";
import { listManagedTournaments } from "@/lib/organizers";
import { paymentMethodLabels } from "@/lib/payment-settings";
import type { AdminIdentity } from "@/lib/admin-auth";

export async function SuperAdminDashboard({ admin }: { admin: AdminIdentity }) {
  const tournaments = await listManagedTournaments(admin);
  const [registrations, admins] = await Promise.all([
    listRegistrations({ includeProofs: false, slugs: tournaments.map((event) => event.slug) }),
    listAdminUsers(),
  ]);
  const eventBySlug = new Map(tournaments.map((tournament) => [tournament.slug, tournament]));
  const finance = new Map<string, { verified: number; pending: number; entries: number }>();
  let verifiedFees = 0;
  let pendingFees = 0;
  let submittedFees = 0;
  let awaitingReview = 0;

  for (const row of registrations) {
    if (row.teamStatus === "disqualified") continue;
    const amount = Number.isFinite(row.feeAmount) ? row.feeAmount : eventBySlug.get(row.tournamentSlug)?.registrationFee ?? 0;
    const isVerified = row.teamStatus === "confirmed" || row.teamStatus === "checked-in";
    submittedFees += amount;
    if (isVerified) verifiedFees += amount;
    else {
      pendingFees += amount;
      awaitingReview += 1;
    }

    const method = row.paymentMethod ? paymentMethodLabels[row.paymentMethod] : "Unspecified";
    const current = finance.get(method) ?? { verified: 0, pending: 0, entries: 0 };
    current.entries += 1;
    if (isVerified) current.verified += amount;
    else current.pending += amount;
    finance.set(method, current);
  }

  const activeTournaments = tournaments.filter((tournament) => tournament.status !== "completed").length;
  const activeAdmins = admins.filter((user) => user.active && user.role === "admin").length;
  const activeSuperAdmins = admins.filter((user) => user.active && user.role === "super_admin").length;
  const stats = [
    { label: "Verified entry fees", value: formatNpr(verifiedFees), note: "Confirmed and checked-in entries", icon: WalletCards },
    { label: "Pending fee review", value: formatNpr(pendingFees), note: `${awaitingReview} entries awaiting review`, icon: Clock3 },
    { label: "Active tournaments", value: String(activeTournaments), note: `${tournaments.length} total tournaments`, icon: Trophy },
    { label: "Administrator accounts", value: String(activeAdmins + activeSuperAdmins), note: `${activeAdmins} Admin · ${activeSuperAdmins} Super Admin`, icon: Users },
  ];

  return (
    <AdminShell active="Dashboard">
      <div className="admin-heading">
        <div>
          <div className="eyebrow">Super Admin overview</div>
          <h1>Platform dashboard</h1>
          <p>Welcome, {admin.displayName || admin.email}. Review access, plus the tournaments and registrations you created.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/cms" className="btn"><FileText size={14} /> CMS</Link>
          <Link href="/admin/users" className="btn btn-primary"><ShieldCheck size={14} /> Manage admin access</Link>
        </div>
      </div>

      <div className="admin-stats">
        {stats.map(({ label, value, note, icon: Icon }) => (
          <article className="card admin-stat" key={label}>
            <label className="flex items-center justify-between gap-3">{label}<Icon size={16} className="text-red-400" aria-hidden /></label>
            <strong>{value}</strong>
            <small>{note}</small>
          </article>
        ))}
      </div>

      <div className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1.15fr)_minmax(320px,0.85fr)]">
        <section className="card table-card">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-white">Financial status</h2>
              <p className="mt-1 text-xs text-zinc-500">Fees by selected payment method · {formatNpr(submittedFees)} submitted</p>
            </div>
            <Link href="/admin/registrations" className="text-xs text-red-300 hover:text-white">Review payments <ArrowUpRight size={13} className="inline" /></Link>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-zinc-500">Confirmed and checked-in entries count as verified. Pending entries remain estimates until an Admin confirms payment.</p>
          <div className="table-scroll mt-3">
            <table className="data-table">
              <thead><tr><th>Payment method</th><th>Verified</th><th>Pending</th><th>Entries</th></tr></thead>
              <tbody>
                {[...finance.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([method, values]) => (
                  <tr key={method}>
                    <td>{method}</td>
                    <td className="text-emerald-300">{formatNpr(values.verified)}</td>
                    <td className="text-amber-200">{formatNpr(values.pending)}</td>
                    <td>{values.entries}</td>
                  </tr>
                ))}
                {!finance.size ? <tr><td colSpan={4}>No registrations have been submitted yet.</td></tr> : null}
              </tbody>
            </table>
          </div>
        </section>

        <section className="card table-card">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-white">Administrator access</h2>
              <p className="mt-1 text-xs text-zinc-500">{admins.filter((user) => user.active).length} active accounts</p>
            </div>
            <Link href="/admin/users" className="text-xs text-red-300 hover:text-white">Manage <ArrowUpRight size={13} className="inline" /></Link>
          </div>
          <div className="mt-4 space-y-3">
            {admins.filter((user) => user.active).slice(0, 6).map((user) => (
              <div key={user.id} className="flex items-center justify-between gap-3 border-b border-white/[0.07] pb-3 last:border-0 last:pb-0">
                <div className="min-w-0">
                  <p className="truncate text-sm text-white">{user.displayName || user.email}</p>
                  <p className="truncate text-xs text-zinc-500">{user.email}</p>
                </div>
                <span className="shrink-0 rounded-full border border-white/10 px-2 py-1 text-[10px] text-zinc-300">{user.role === "super_admin" ? "Super Admin" : "Admin"}</span>
              </div>
            ))}
            {!admins.some((user) => user.active) ? <p className="text-sm text-zinc-500">No active administrator accounts.</p> : null}
          </div>
        </section>
      </div>

      <section className="card table-card mt-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white">Latest registrations</h2>
            <p className="mt-1 text-xs text-zinc-500">{registrations.length} entries for tournaments you created</p>
          </div>
          <Link href="/admin/registrations" className="text-xs text-red-300 hover:text-white">Open registration desk <ArrowUpRight size={13} className="inline" /></Link>
        </div>
        <div className="table-scroll mt-3">
          <table className="data-table">
            <thead><tr><th>Entry</th><th>Tournament</th><th>Fee</th><th>Payment</th><th>Status</th><th>Submitted</th></tr></thead>
            <tbody>
              {registrations.slice(0, 8).map((row) => (
                <tr key={row.id}>
                  <td>{row.teamName}<small className="block text-zinc-500">{row.captain}</small></td>
                  <td>{row.tournament}</td>
                  <td>{formatNpr(row.feeAmount)}</td>
                  <td>{row.paymentMethod ? paymentMethodLabels[row.paymentMethod] : "Unspecified"}</td>
                  <td><span className={row.teamStatus === "confirmed" || row.teamStatus === "checked-in" ? "text-emerald-300" : row.teamStatus === "disqualified" ? "text-red-300" : "text-amber-200"}>{row.teamStatus}</span></td>
                  <td>{row.submitted}</td>
                </tr>
              ))}
              {!registrations.length ? <tr><td colSpan={6}>No registrations yet.</td></tr> : null}
            </tbody>
          </table>
        </div>
      </section>
    </AdminShell>
  );
}
