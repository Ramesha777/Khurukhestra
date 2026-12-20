"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/forms/field";
import { savePaymentSettingsAction, type PaymentSettingsActionState } from "@/app/admin/payments/actions";
import { SuccessNotice } from "@/components/notice-popup";
import { fieldClass } from "@/lib/styles";
import { paymentMethodIds, paymentMethodLabels, type PaymentMethod, type PaymentMethodId } from "@/lib/payment-settings";

const initial: PaymentSettingsActionState = { error: "", message: "" };

export function PaymentSettingsForm({ methods: initialMethods, organizerId = "" }: { methods: PaymentMethod[]; organizerId?: string }) {
  const [methods, setMethods] = useState(initialMethods);
  const [state, action, pending] = useActionState(savePaymentSettingsAction, initial);
  const [uploading, setUploading] = useState<PaymentMethodId | null>(null);
  const [uploadError, setUploadError] = useState("");

  function update(id: PaymentMethodId, patch: Partial<PaymentMethod>) {
    setMethods((current) => current.map((method) => method.id === id ? { ...method, ...patch } : method));
  }

  async function uploadQr(event: React.ChangeEvent<HTMLInputElement>, id: PaymentMethodId) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploading(id);
    setUploadError("");
    const form = new FormData();
    form.set("file", file);
    try {
      const response = await fetch("/api/admin/payment-qr", { method: "POST", body: form });
      const result = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !result.url) {
        setUploadError(result.error || "The QR image could not be uploaded.");
        return;
      }
      update(id, { qrCodeUrl: result.url });
    } catch {
      setUploadError("The QR image could not be uploaded.");
    } finally {
      setUploading(null);
    }
  }

  return (
    <form action={action} className="mt-5 grid gap-4">
      <input type="hidden" name="methods" value={JSON.stringify(methods)} />
      <input type="hidden" name="organizerId" value={organizerId} />
      {state.error ? <p className="rounded-lg border border-red-500/25 bg-red-500/10 p-3 text-sm text-red-200" role="alert">{state.error}</p> : null}
      <SuccessNotice active={Boolean(state.message) && !pending} title="Payment details saved" message={state.message} />
      {uploadError ? <p className="text-sm text-red-300" role="alert">{uploadError}</p> : null}
      <div className="grid gap-4 xl:grid-cols-2">
        {paymentMethodIds.map((id) => {
          const method = methods.find((item) => item.id === id)!;
          const label = paymentMethodLabels[id];
          return (
            <section key={id} className="rounded-2xl border border-white/10 bg-white/[0.025] p-4 sm:p-5">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="font-heading text-lg font-semibold text-white">{label}</h2>
                <label className="flex cursor-pointer items-center gap-2 text-sm text-zinc-300">
                  <input type="checkbox" checked={method.enabled} onChange={(event) => update(id, { enabled: event.target.checked })} className="size-4 accent-red-500" />
                  Enabled
                </label>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {id === "bank-transfer" ? (
                  <Field label="Bank name" htmlFor={`${id}-bank`}>
                    <Input id={`${id}-bank`} className={fieldClass} value={method.bankName} onChange={(event) => update(id, { bankName: event.target.value })} placeholder="Bank name" />
                  </Field>
                ) : null}
                <Field label="Account name" htmlFor={`${id}-name`}>
                  <Input id={`${id}-name`} className={fieldClass} value={method.accountName} onChange={(event) => update(id, { accountName: event.target.value })} placeholder="Account holder" />
                </Field>
                <Field label={id === "bank-transfer" ? "Account number" : "Account / wallet number"} htmlFor={`${id}-number`}>
                  <Input id={`${id}-number`} className={fieldClass} value={method.accountNumber} onChange={(event) => update(id, { accountNumber: event.target.value })} placeholder="Account number" inputMode="text" />
                </Field>
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
                <Field label="QR code image URL" htmlFor={`${id}-qr`}>
                  <Input id={`${id}-qr`} className={fieldClass} type="url" value={method.qrCodeUrl} onChange={(event) => update(id, { qrCodeUrl: event.target.value })} placeholder="Paste image URL" inputMode="url" />
                </Field>
                <label className="btn h-10 cursor-pointer whitespace-nowrap">
                  {uploading === id ? "Uploading…" : "Upload QR"}
                  <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="sr-only" disabled={uploading !== null || pending} onChange={(event) => uploadQr(event, id)} />
                </label>
              </div>
              {method.qrCodeUrl ? <img src={method.qrCodeUrl} alt={`${label} QR code`} className="mt-3 size-28 rounded-lg border border-white/10 bg-white object-contain p-1" /> : null}
            </section>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={pending || uploading !== null}>{pending ? "Saving…" : "Save payment details"}</Button>
        <p className="text-xs text-zinc-500">Only enabled methods are shown at player checkout.</p>
      </div>
    </form>
  );
}
