"use client";

import { useActionState } from "react";
import { inviteOrganizerHelperAction, removeOrganizerHelperAction, type InviteHelperState } from "@/app/admin/tournaments/organizer-actions";
import { Field } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { fieldClass } from "@/lib/styles";

const initial: InviteHelperState = { error: "", message: "" };

export function OrganizerHelpers({
  organizerId,
  helpers,
}: {
  organizerId: string;
  helpers: { id: string; email: string; displayName: string }[];
}) {
  const [state, action, pending] = useActionState(inviteOrganizerHelperAction, initial);
  return (
    <section className="card mt-4">
      <h2 className="text-lg font-semibold text-white">Helpers</h2>
      <p className="mt-1 text-xs text-zinc-500">A helper signs in with Google and sees this same desk, limited to your tournaments.</p>
      {helpers.length ? (
        <ul className="mt-4 divide-y divide-white/10">
          {helpers.map((helper) => (
            <li key={helper.id} className="flex items-center justify-between gap-3 py-2">
              <span>
                <span className="block text-sm text-white">{helper.displayName || helper.email}</span>
                <span className="block text-xs text-zinc-500">{helper.email}</span>
              </span>
              <form action={removeOrganizerHelperAction}>
                <input type="hidden" name="organizerId" value={organizerId} />
                <input type="hidden" name="memberId" value={helper.id} />
                <button className="btn" type="submit">Remove</button>
              </form>
            </li>
          ))}
        </ul>
      ) : <p className="mt-3 text-sm text-zinc-400">No helpers yet.</p>}
      <form action={action} className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
        <input type="hidden" name="organizerId" value={organizerId} />
        <Field label="Google account email" htmlFor="helper-email" error={state.error}>
          <Input id="helper-email" name="email" type="email" className={fieldClass} placeholder="name@gmail.com" required />
        </Field>
        <Button type="submit" disabled={pending}>{pending ? "Inviting…" : "Invite helper"}</Button>
        {state.message ? <p className="text-sm text-emerald-300 sm:col-span-2" role="status">{state.message}</p> : null}
      </form>
    </section>
  );
}
