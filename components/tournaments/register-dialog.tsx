"use client";

import { useState } from "react";
import { toast } from "sonner";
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
import type { Tournament } from "@/lib/types";

const empty = { teamName: "", captain: "", email: "", phone: "", transactionId: "", agree: false };

export function RegisterDialog({
  tournament,
  open,
  onOpenChange,
}: {
  tournament: Tournament;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);

  function update(key: "teamName" | "captain" | "email" | "phone" | "transactionId", value: string) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const payload = { ...values, tournamentSlug: tournament.slug };
    const nextErrors = validateRegistration(payload);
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
      toast.success("Registration received. The desk will confirm the fee.");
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
          setValues(empty);
        }
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl text-white">Register now</DialogTitle>
          <DialogDescription>{tournament.title}</DialogDescription>
        </DialogHeader>
        {done ? (
          <p className="text-sm leading-relaxed text-zinc-300">
            The roster is pending. It moves to confirmed when the entry fee reference matches {values.teamName || "your team"}.
          </p>
        ) : (
          <form className="grid gap-4" onSubmit={onSubmit} noValidate>
            <Field label="Team name" htmlFor="reg-team" error={errors.teamName}>
              <Input id="reg-team" className={fieldClass} value={values.teamName} onChange={(event) => update("teamName", event.target.value)} aria-invalid={Boolean(errors.teamName)} />
            </Field>
            <Field label="Captain name" htmlFor="reg-captain" error={errors.captain}>
              <Input id="reg-captain" className={fieldClass} value={values.captain} onChange={(event) => update("captain", event.target.value)} aria-invalid={Boolean(errors.captain)} />
            </Field>
            <Field label="Email" htmlFor="reg-email" error={errors.email}>
              <Input id="reg-email" type="email" className={fieldClass} value={values.email} onChange={(event) => update("email", event.target.value)} aria-invalid={Boolean(errors.email)} />
            </Field>
            <Field label="Phone number" htmlFor="reg-phone" error={errors.phone}>
              <Input id="reg-phone" type="tel" className={fieldClass} value={values.phone} onChange={(event) => update("phone", event.target.value)} aria-invalid={Boolean(errors.phone)} />
            </Field>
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
            <Button type="submit" className="h-11" disabled={pending || !canRegister(tournament.status)}>
              {pending ? "Sending…" : "Submit registration"}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
