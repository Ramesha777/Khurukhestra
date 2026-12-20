"use client";

import { useActionState } from "react";
import { addAdminUserAction, type AddAdminState } from "@/app/admin/users/actions";
import { SuccessNotice } from "@/components/notice-popup";
import { Field } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { fieldClass } from "@/lib/styles";

const initial: AddAdminState = { error: "", message: "" };

export function AdminAccessForm() {
  const [state, action, pending] = useActionState(addAdminUserAction, initial);
  return (
    <form action={action} className="card grid gap-4 sm:grid-cols-[minmax(0,1fr)_220px_auto] sm:items-end">
      <Field label="Google account email" htmlFor="admin-email" error={state.error}>
        <Input id="admin-email" name="email" className={fieldClass} type="email" autoComplete="off" placeholder="admin@example.com" required />
      </Field>
      <Field label="Access level" htmlFor="admin-role">
        <select id="admin-role" name="role" className={`${fieldClass} rounded-md border border-white/15 px-3 text-sm`} defaultValue="admin">
          <option value="admin">Admin</option>
          <option value="super_admin">Super Admin</option>
        </select>
      </Field>
      <Button type="submit" disabled={pending}>{pending ? "Adding…" : "Add account"}</Button>
      <SuccessNotice active={Boolean(state.message) && !pending} title="Account added" message={state.message} />
    </form>
  );
}
