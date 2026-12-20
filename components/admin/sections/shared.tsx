"use client";

import { startTransition, useActionState, useState } from "react";
import type { ReactNode } from "react";
import { saveSectionAction, type SectionState } from "@/app/admin/tournaments/section-actions";
import { SuccessNotice } from "@/components/notice-popup";
import { Button } from "@/components/ui/button";

export const selectClass = "h-11 w-full rounded-md border border-white/15 bg-white/[0.03] px-3 text-sm text-white";
export const labelClass = "grid gap-1.5 text-xs text-zinc-400";

const initial: SectionState = { error: "", ok: false };

export function useSectionSave(slug: string, section: string) {
  const [state, action, pending] = useActionState(saveSectionAction, initial);
  const [dirty, setDirty] = useState(false);

  function save(payload: unknown) {
    const formData = new FormData();
    formData.set("slug", slug);
    formData.set("section", section);
    formData.set("payload", JSON.stringify(payload));
    setDirty(false);
    startTransition(() => action(formData));
  }

  return {
    save,
    pending,
    touch: () => setDirty(true),
    error: dirty ? "" : state.error,
    saved: state.ok && !dirty && !pending,
  };
}

export function SaveBar({
  label,
  pending,
  error,
  saved,
  onSave,
  children,
}: {
  label: string;
  pending: boolean;
  error: string;
  saved: boolean;
  onSave: () => void;
  children?: ReactNode;
}) {
  return (
    <div className="mt-5 flex flex-wrap items-center gap-3">
      {children}
      <Button type="button" disabled={pending} onClick={onSave}>
        {pending ? "Saving…" : label}
      </Button>
      {error ? (
        <p className="text-sm text-red-300" role="alert">
          {error}
        </p>
      ) : null}
      <SuccessNotice active={saved} title="Saved" message="The public page now shows this." />
    </div>
  );
}

export function SectionCard({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <section className="card admin-editor-card mt-3">
      <div className="mb-3 flex min-w-0 items-start justify-between gap-3">
        <h2 className="text-base font-semibold text-white sm:text-lg">{title}</h2>
        {description ? <p className="max-w-xl text-right text-xs leading-5 text-zinc-500">{description}</p> : null}
      </div>
      {children}
    </section>
  );
}

export function RemoveButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" className="review" onClick={onClick} aria-label={label}>
      Remove
    </button>
  );
}

export function EmptyRow({ children }: { children: ReactNode }) {
  return <p className="rounded-xl border border-dashed border-white/15 px-4 py-6 text-sm text-zinc-400">{children}</p>;
}
