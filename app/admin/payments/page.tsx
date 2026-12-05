import { AdminShell } from "@/components/admin-shell";
import { PaymentSettingsForm } from "@/components/admin/payment-settings-form";
import { readPaymentSettings } from "@/lib/payment-settings";

export default async function PaymentsPage() {
  const settings = await readPaymentSettings();
  return (
    <AdminShell active="Payments">
      <div className="admin-heading">
        <div>
          <div className="eyebrow">Organizer settings</div>
          <h1>Payments</h1>
          <p>Choose the payment options players see during registration.</p>
        </div>
      </div>
      {!settings.ready ? (
        <p className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-100">
          Apply the payment checkout migration in Supabase to save methods and payment proofs.
        </p>
      ) : null}
      <PaymentSettingsForm methods={settings.methods} />
    </AdminShell>
  );
}
