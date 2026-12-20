"use client";

import { useActionState } from "react";
import { saveSiteCmsAction, type SiteCmsState } from "@/app/admin/cms/actions";
import { SuccessNotice } from "@/components/notice-popup";
import { Field } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { fieldClass } from "@/lib/styles";
import { socials, type SiteCms } from "@/lib/site";

const initial: SiteCmsState = { error: "", message: "" };

export function SiteCmsForm({ values }: { values: SiteCms }) {
  const [state, action, pending] = useActionState(saveSiteCmsAction, initial);
  return (
    <form action={action} className="card grid gap-4 sm:grid-cols-2">
      <Field label="Email" htmlFor="cms-email">
        <Input id="cms-email" name="email" type="email" className={fieldClass} defaultValue={values.email} required />
      </Field>
      <Field label="Phone" htmlFor="cms-phone">
        <Input id="cms-phone" name="phone" type="tel" className={fieldClass} defaultValue={values.phone} placeholder="01-4544120" />
      </Field>
      <Field label="Second phone" htmlFor="cms-mobile">
        <Input id="cms-mobile" name="mobile" type="tel" className={fieldClass} defaultValue={values.mobile} placeholder="980-1203344" />
      </Field>
      <Field label="WhatsApp" htmlFor="cms-whatsapp">
        <Input id="cms-whatsapp" name="whatsapp" type="tel" className={fieldClass} defaultValue={values.whatsapp} placeholder="980-1203344" />
      </Field>
      <Field label="Desk hours" htmlFor="cms-hours">
        <Input id="cms-hours" name="hours" className={fieldClass} defaultValue={values.hours} />
      </Field>
      <h2 className="sm:col-span-2 text-sm font-semibold text-white">Social links</h2>
      {socials.map((item) => (
        <Field key={item.id} label={item.label} htmlFor={`cms-${item.id}`}>
          <Input
            id={`cms-${item.id}`}
            name={item.id}
            type="url"
            className={fieldClass}
            defaultValue={values[item.id]}
            placeholder={item.href}
          />
        </Field>
      ))}
      <div className="sm:col-span-2">
        <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save"}</Button>
      </div>
      {state.error ? <p className="text-sm text-red-300 sm:col-span-2" role="alert">{state.error}</p> : null}
      <SuccessNotice active={Boolean(state.message) && !pending} title="Contact details saved" message={state.message} />
    </form>
  );
}
