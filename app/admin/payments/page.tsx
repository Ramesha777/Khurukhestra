import Link from "next/link";
import { AdminShell } from "@/components/admin-shell";
import { FeeReview } from "@/components/admin/fee-review";
import { PaymentSettingsForm } from "@/components/admin/payment-settings-form";
import { FlashNotice } from "@/components/notice-popup";
import { listRegistrations } from "@/lib/admin/registrations";
import { requireAdmin } from "@/lib/admin-auth";
import { listManagedTournaments, listOrganizerAccounts, managedOrganizerIds } from "@/lib/organizers";
import { readPaymentSettings, readTournamentPaymentSettings } from "@/lib/payment-settings-cache";
import { ownersColumnReady } from "@/lib/tournaments/store";

export default async function PaymentsPage({ searchParams }: { searchParams: Promise<{ organizer?: string; saved?: string }> }) {
  const admin = await requireAdmin();
  const ownersReady = await ownersColumnReady();
  const { organizer, saved } = await searchParams;
  const flashSearch = new URLSearchParams(Object.entries({ organizer, saved }).filter((entry): entry is [string, string] => Boolean(entry[1]))).toString();
  const savedNotice = saved === "1" ? <FlashNotice title="Payment details saved" message="Players now see these payment options during registration." clear={["saved"]} search={flashSearch} /> : null;
  if (!ownersReady) {
    const [settings, registrations] = await Promise.all([
      readPaymentSettings(),
      admin.role === "super_admin" ? Promise.resolve([]) : listRegistrations(),
    ]);
    return (
      <AdminShell active="Payments">
        {savedNotice}
        <div className="admin-heading">
          <div>
            <div className="eyebrow">Organizer settings</div>
            <h1>Payments</h1>
            <p>Review fee proofs, then choose the payment options players see during registration.</p>
          </div>
        </div>
        {admin.role === "super_admin" ? (
          <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-100">
            Fee proofs for another organiser stay on that organiser’s desk.
          </p>
        ) : <FeeReview rows={registrations} />}
        {!settings.ready ? (
          <p className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-100">
            Apply the payment checkout migration in Supabase to save methods and payment proofs.
          </p>
        ) : null}
        <p className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-100">
          Paste the organizer migration in the Supabase SQL Editor before each organiser keeps separate payment details.
        </p>
        {admin.role === "super_admin" ? null : <PaymentSettingsForm methods={settings.methods} />}
      </AdminShell>
    );
  }
  const accounts = await listOrganizerAccounts();
  const managedIds = await managedOrganizerIds(admin);
  const organisers = accounts
    .filter((account) => managedIds?.has(account.id))
    .map((account) => ({ id: account.id, label: account.displayName ? `${account.displayName} · ${account.email}` : account.email }));
  const choices = organisers;
  const selected = choices.find((choice) => choice.id === organizer) ?? choices[0];
  const events = await listManagedTournaments(admin);
  const [settings, registrations] = await Promise.all([
    selected?.id ? readTournamentPaymentSettings(selected.id) : readPaymentSettings(),
    listRegistrations(events ? { slugs: events.map((event) => event.slug) } : {}),
  ]);

  return (
    <AdminShell active="Payments">
      {savedNotice}
      <div className="admin-heading">
        <div>
          <div className="eyebrow">Organizer settings</div>
          <h1>Payments</h1>
          <p>Review fee proofs for your tournaments, then set the payment options those players see.</p>
        </div>
      </div>
      <FeeReview rows={registrations} />
      {!settings.ready ? (
        <p className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-100">
          Apply the organizer migration in the Supabase SQL Editor before saving a separate payment desk for each organiser.
        </p>
      ) : null}
      {choices.length > 1 ? (
        <form className="mt-4 flex flex-wrap items-center gap-3" action="/admin/payments">
          <label className="text-sm text-zinc-300" htmlFor="payment-organizer">Payment details for</label>
          <select id="payment-organizer" name="organizer" defaultValue={selected?.id ?? ""} className="rounded-md border border-white/15 bg-transparent px-3 py-2 text-sm text-white">
            {choices.map((choice) => <option key={choice.id || "shared"} value={choice.id}>{choice.label}</option>)}
          </select>
          <button className="btn" type="submit">Show</button>
        </form>
      ) : null}
      {selected ? <PaymentSettingsForm key={selected.id || "shared"} methods={settings.methods} organizerId={selected.id} /> : (
        <p className="mt-4 text-sm text-zinc-400">No organiser account is available for payment details yet.</p>
      )}
      {admin.role === "helper" ? <p className="mt-3 text-xs text-zinc-500">Helpers can update payment details only for organisers who invited them. <Link href="/admin/tournaments">Back to tournaments</Link></p> : null}
    </AdminShell>
  );
}
