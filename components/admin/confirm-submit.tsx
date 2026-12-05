"use client";

import { useState } from "react";
import type { ReactNode } from "react";

export function ConfirmSubmit({
  action,
  fields,
  label,
  confirm,
}: {
  action: (formData: FormData) => void | Promise<void>;
  fields: Record<string, string>;
  label: string;
  confirm: string;
}) {
  const [open, setOpen] = useState(false);

  if (!open) {
    return (
      <button type="button" className="review" onClick={() => setOpen(true)}>
        {label}
      </button>
    );
  }

  return (
    <form action={action} className="inline-flex items-center gap-2">
      {Object.entries(fields).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <span className="text-xs text-zinc-400">{confirm}</span>
      <button className="review" type="submit">
        Confirm
      </button>
      <button type="button" className="text-xs text-zinc-500" onClick={() => setOpen(false)}>
        Cancel
      </button>
    </form>
  );
}

export function AdminNote({ children }: { children: ReactNode }) {
  return <p className="mb-4 text-sm text-red-300">{children}</p>;
}
