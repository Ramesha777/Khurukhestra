"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useNotice } from "@/components/notice-popup";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/forms/field";
import { validateRegistration, type FieldErrors } from "@/lib/forms";
import { canRegister } from "@/lib/labels";
import { fieldClass } from "@/lib/styles";
import type { Tournament, TournamentMember, TournamentTeamType } from "@/lib/types";
import { paymentMethodLabels, type PaymentMethod, type PaymentMethodId } from "@/lib/payment-settings";

type RegistrationValues = {
  teamName: string;
  email: string;
  phone: string;
  transactionId: string;
  paymentMethod: PaymentMethodId | "";
  teamLogoUrl: string;
  paymentScreenshotKey: string;
  members: TournamentMember[];
  agree: boolean;
};

function emptyValues(teamSize: number, paymentMethod: PaymentMethodId | ""): RegistrationValues {
  return {
    teamName: "",
    email: "",
    phone: "",
    transactionId: "",
    paymentMethod,
    teamLogoUrl: "",
    paymentScreenshotKey: "",
    members: Array.from({ length: teamSize }, () => ({ name: "", playerId: "" })),
    agree: false,
  };
}

function rosterSize(teamType: TournamentTeamType, teamSize?: number) {
  return teamType === "solo" ? 1 : teamType === "duo" ? 2 : teamSize ?? 4;
}

export function RegisterDialog({
  tournament,
  paymentMethods,
  open,
  onOpenChange,
}: {
  tournament: Tournament;
  paymentMethods: PaymentMethod[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { showSuccess } = useNotice();
  const teamType = tournament.teamType ?? "squad";
  const teamSize = rosterSize(teamType, tournament.teamSize);
  const [values, setValues] = useState(() => emptyValues(teamSize, paymentMethods[0]?.id ?? ""));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingProof, setUploadingProof] = useState(false);
  const [logoError, setLogoError] = useState("");
  const [proofError, setProofError] = useState("");
  const [proofFileName, setProofFileName] = useState("");

  function update(key: "teamName" | "email" | "phone" | "transactionId" | "paymentMethod", value: string) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function uploadAsset(event: React.ChangeEvent<HTMLInputElement>, kind: "team-logo" | "payment-screenshot") {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const setUploading = kind === "team-logo" ? setUploadingLogo : setUploadingProof;
    const setError = kind === "team-logo" ? setLogoError : setProofError;
    setUploading(true);
    setError("");
    const form = new FormData();
    form.set("file", file);
    form.set("kind", kind);
    try {
      const response = await fetch("/api/registration-assets", { method: "POST", body: form });
      const result = (await response.json()) as { url?: string; key?: string; error?: string };
      if (!response.ok || (kind === "team-logo" ? !result.url : !result.key)) {
        setError(result.error || "The image could not be uploaded.");
        return;
      }
      if (kind === "team-logo") {
        setValues((current) => ({ ...current, teamLogoUrl: result.url! }));
      } else {
        setValues((current) => ({ ...current, paymentScreenshotKey: result.key! }));
        setProofFileName(file.name);
      }
    } catch {
      setError("The image could not be uploaded.");
    } finally {
      setUploading(false);
    }
  }

  function updateMember(index: number, key: keyof TournamentMember, value: string) {
    setValues((current) => ({
      ...current,
      members: current.members.map((member, memberIndex) => memberIndex === index ? { ...member, [key]: value } : member),
    }));
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const captain = values.members[0]?.name ?? "";
    const payload = {
      ...values,
      teamName: teamType === "solo" ? captain : values.teamName,
      captain,
      tournamentSlug: tournament.slug,
    };
    const nextErrors = validateRegistration(payload, teamType, teamSize);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length || !canRegister(tournament.status)) return;

    setPending(true);
    try {
      const response = await fetch("/api/registrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = (await response.json()) as { ok?: boolean; errors?: FieldErrors };
      if (!response.ok || !body.ok) {
        setErrors(body.errors ?? { form: "Registration could not be saved." });
        toast.error("Check the form and try again.");
        return;
      }
      setDone(true);
      showSuccess("Registration received. The desk will confirm the fee.", "Registration received");
    } catch {
      toast.error("The desk could not be reached. Try again in a moment.");
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) {
          setDone(false);
          setErrors({});
          setValues(emptyValues(teamSize, paymentMethods[0]?.id ?? ""));
          setLogoError("");
          setProofError("");
          setProofFileName("");
        }
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl text-white">Register now</DialogTitle>
          <DialogDescription>{tournament.title}</DialogDescription>
        </DialogHeader>
        {done ? (
          <p className="text-sm leading-relaxed text-zinc-300">
            The roster is pending. It moves to confirmed when the entry fee reference matches {teamType === "solo" ? values.members[0]?.name || "your entry" : values.teamName || "your team"}.
          </p>
        ) : (
          <form className="grid gap-4" onSubmit={onSubmit} noValidate>
            {errors.form ? <p className="text-sm text-destructive">{errors.form}</p> : null}
            {teamType !== "solo" ? (
              <Field label="Team name" htmlFor="reg-team" error={errors.teamName}>
                <Input id="reg-team" className={fieldClass} value={values.teamName} onChange={(event) => update("teamName", event.target.value)} aria-invalid={Boolean(errors.teamName)} />
              </Field>
            ) : null}
            <div className="grid gap-2">
              <label className="text-sm font-medium text-zinc-200" htmlFor="reg-team-logo">{teamType === "solo" ? "Player image" : "Team logo"} <span className="font-normal text-zinc-500">(optional)</span></label>
              <div className="flex flex-wrap items-center gap-3">
                <label className="btn h-10 cursor-pointer">
                  {uploadingLogo ? "Uploading…" : values.teamLogoUrl ? "Change logo" : "Upload logo"}
                  <input id="reg-team-logo" type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="sr-only" disabled={uploadingLogo || pending} onChange={(event) => uploadAsset(event, "team-logo")} />
                </label>
                {values.teamLogoUrl ? <img src={values.teamLogoUrl} alt="Team logo preview" className="size-12 rounded-lg border border-white/10 object-cover" /> : <span className="text-xs text-zinc-500">JPG, PNG, WEBP or GIF · 8 MB max</span>}
              </div>
              {logoError ? <p className="text-sm text-destructive" role="alert">{logoError}</p> : null}
            </div>
            <div className="grid gap-3">
              <div>
                <h3 className="text-sm font-medium text-white">{teamType === "solo" ? "Player details" : "Team roster"}</h3>
                {teamType !== "solo" ? <p className="mt-1 text-xs text-zinc-500">First player is the team captain.</p> : null}
              </div>
              {errors.members ? <p className="text-sm text-destructive">{errors.members}</p> : null}
              {values.members.map((member, index) => (
                <div key={index} className="grid gap-3 rounded-xl border border-white/10 bg-white/[0.025] p-3 sm:grid-cols-2">
                  <Field
                    label={teamType === "solo" ? "Player name" : `Player ${index + 1}${index === 0 ? " · Captain" : ""}`}
                    htmlFor={`reg-member-${index}`}
                    error={errors[`memberName.${index}`]}
                  >
                    <Input
                      id={`reg-member-${index}`}
                      className={fieldClass}
                      value={member.name}
                      onChange={(event) => updateMember(index, "name", event.target.value)}
                      aria-invalid={Boolean(errors[`memberName.${index}`])}
                    />
                  </Field>
                  <Field label="In-game ID" htmlFor={`reg-player-id-${index}`} error={errors[`playerId.${index}`]}>
                    <Input
                      id={`reg-player-id-${index}`}
                      className={fieldClass}
                      value={member.playerId}
                      onChange={(event) => updateMember(index, "playerId", event.target.value)}
                      aria-invalid={Boolean(errors[`playerId.${index}`])}
                    />
                  </Field>
                </div>
              ))}
            </div>
            <Field label="Email" htmlFor="reg-email" error={errors.email}>
              <Input id="reg-email" type="email" className={fieldClass} value={values.email} onChange={(event) => update("email", event.target.value)} aria-invalid={Boolean(errors.email)} />
            </Field>
            <Field label="Phone number" htmlFor="reg-phone" error={errors.phone}>
              <Input id="reg-phone" type="tel" className={fieldClass} value={values.phone} onChange={(event) => update("phone", event.target.value)} aria-invalid={Boolean(errors.phone)} />
            </Field>
            <section className="grid gap-3 rounded-xl border border-white/10 bg-white/[0.025] p-4">
              <div>
                <h3 className="text-sm font-semibold text-white">Entry fee · NPR {tournament.registrationFee.toLocaleString("en-IN")}</h3>
                <p className="mt-1 text-xs text-zinc-500">Pay using one of the methods set by the organizer.</p>
              </div>
              {paymentMethods.length ? (
                <Field label="Payment method" htmlFor="reg-payment-method" error={errors.paymentMethod}>
                  <select id="reg-payment-method" className={`${fieldClass} rounded-md border border-white/15 px-3 text-sm`} value={values.paymentMethod} onChange={(event) => update("paymentMethod", event.target.value)}>
                    {paymentMethods.map((method) => <option key={method.id} value={method.id}>{paymentMethodLabels[method.id]}</option>)}
                  </select>
                </Field>
              ) : <p className="text-sm text-amber-200">Payment methods have not been configured yet. Please contact the organizer.</p>}
              {paymentMethods.filter((method) => method.id === values.paymentMethod).map((method) => (
                <div key={method.id} className="flex flex-wrap items-center gap-4 rounded-lg border border-white/10 p-3 text-sm">
                  <dl className="grid min-w-0 gap-1 text-zinc-400">
                    {method.id === "bank-transfer" ? <div><dt className="inline">Bank: </dt><dd className="inline text-white">{method.bankName}</dd></div> : null}
                    <div><dt className="inline">Account name: </dt><dd className="inline text-white">{method.accountName}</dd></div>
                    <div><dt className="inline">Account number: </dt><dd className="inline break-all text-white">{method.accountNumber}</dd></div>
                  </dl>
                  {method.qrCodeUrl ? <img src={method.qrCodeUrl} alt={`${paymentMethodLabels[method.id]} QR code`} className="size-24 rounded-lg bg-white object-contain p-1" /> : null}
                </div>
              ))}
              <Field label="Payment screenshot" htmlFor="reg-payment-screenshot" error={proofError || errors.paymentScreenshotKey}>
                <label className="flex min-h-12 cursor-pointer items-center justify-between gap-3 rounded-md border border-dashed border-white/20 bg-white/[0.03] px-3 py-2 text-sm text-zinc-300 hover:border-red-500/50">
                  <span>{uploadingProof ? "Uploading proof…" : proofFileName || (values.paymentScreenshotKey ? "Payment proof uploaded" : "Choose payment screenshot")}</span>
                  <span className="text-xs text-zinc-500">{values.paymentScreenshotKey ? "Replace" : "Required"}</span>
                  <input id="reg-payment-screenshot" type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="sr-only" disabled={uploadingProof || pending} onChange={(event) => uploadAsset(event, "payment-screenshot")} />
                </label>
              </Field>
            </section>
            <Field label="Transaction ID" htmlFor="reg-transaction" error={errors.transactionId}>
              <Input id="reg-transaction" className={fieldClass} value={values.transactionId} onChange={(event) => update("transactionId", event.target.value)} aria-invalid={Boolean(errors.transactionId)} />
            </Field>
            <div className="space-y-2">
              <label className="flex items-start gap-2 text-sm text-zinc-300">
                <input
                  type="checkbox"
                  className="mt-1 size-4 accent-red-500"
                  checked={values.agree}
                  onChange={(event) => setValues((current) => ({ ...current, agree: event.target.checked }))}
                />
                I agree to the published rules, the roster lock, and the entry fee.
              </label>
              {errors.agree ? <p className="text-sm text-destructive">{errors.agree}</p> : null}
            </div>
            <Button type="submit" className="h-11" disabled={pending || uploadingLogo || uploadingProof || paymentMethods.length === 0 || !canRegister(tournament.status)}>
              {pending ? "Sending…" : "Submit registration"}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
