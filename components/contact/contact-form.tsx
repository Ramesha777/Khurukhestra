"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useNotice } from "@/components/notice-popup";
import { Field } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { supportTopics } from "@/lib/data/content";
import { validateContact, type FieldErrors } from "@/lib/forms";
import { ctaClass, fieldClass } from "@/lib/styles";

const subjects = ["General inquiry", ...supportTopics];

export function ContactForm() {
  const { showSuccess } = useNotice();
  const [values, setValues] = useState({ name: "", email: "", phone: "", subject: "", message: "" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);

  function set<K extends keyof typeof values>(key: K, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const nextErrors = validateContact(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setPending(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const body = (await response.json()) as { ok?: boolean; errors?: FieldErrors };
      if (!response.ok || !body.ok) {
        setErrors(body.errors ?? { form: "The message could not be sent." });
        toast.error("Check the form and try again.");
        return;
      }
      setDone(true);
      showSuccess("Inquiry sent. The desk will reply by email.", "Inquiry sent");
    } catch {
      toast.error("The desk could not be reached.");
    } finally {
      setPending(false);
    }
  }

  if (done) {
    return (
      <div className="rounded-2xl bg-white/[0.03] p-6 ring-1 ring-red-500/30">
        <h2 className="font-heading text-2xl text-white">Inquiry received</h2>
        <p className="mt-2 text-sm leading-relaxed text-zinc-300">
          Thanks, {values.name.split(" ")[0]}. We reply to {values.email} about {values.subject.toLowerCase()}.
        </p>
      </div>
    );
  }

  return (
    <form className="grid gap-4 rounded-2xl bg-white/[0.03] p-5 ring-1 ring-white/10 sm:p-6" onSubmit={onSubmit} noValidate>
      <h2 className="font-heading text-2xl text-white">Contact form</h2>
      <Field label="Full name" htmlFor="contact-name" error={errors.name}>
        <Input id="contact-name" className={fieldClass} value={values.name} onChange={(event) => set("name", event.target.value)} aria-invalid={Boolean(errors.name)} autoComplete="name" />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Email" htmlFor="contact-email" error={errors.email}>
          <Input id="contact-email" type="email" className={fieldClass} value={values.email} onChange={(event) => set("email", event.target.value)} aria-invalid={Boolean(errors.email)} autoComplete="email" />
        </Field>
        <Field label="Phone number" htmlFor="contact-phone" error={errors.phone}>
          <Input id="contact-phone" type="tel" className={fieldClass} value={values.phone} onChange={(event) => set("phone", event.target.value)} aria-invalid={Boolean(errors.phone)} autoComplete="tel" />
        </Field>
      </div>
      <Field label="Subject" htmlFor="contact-subject" error={errors.subject}>
        <Select value={values.subject || undefined} onValueChange={(value) => set("subject", value)}>
          <SelectTrigger id="contact-subject" className={`${fieldClass} w-full`} aria-invalid={Boolean(errors.subject)}>
            <SelectValue placeholder="Choose a subject" />
          </SelectTrigger>
          <SelectContent position="popper">
            {subjects.map((subject) => (
              <SelectItem key={subject} value={subject}>
                {subject}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      <Field label="Message" htmlFor="contact-message" error={errors.message}>
        <Textarea id="contact-message" className="min-h-32 bg-white/[0.03]" value={values.message} onChange={(event) => set("message", event.target.value)} aria-invalid={Boolean(errors.message)} />
      </Field>
      {errors.form ? <p className="text-sm text-destructive">{errors.form}</p> : null}
      <Button type="submit" className={ctaClass} disabled={pending}>
        {pending ? "Sending…" : "Submit Inquiry"}
      </Button>
    </form>
  );
}
