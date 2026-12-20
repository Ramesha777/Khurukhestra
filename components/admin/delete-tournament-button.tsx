"use client";

import { useRef, useState } from "react";
import { deleteTournamentAction } from "@/app/admin/tournaments/actions";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

export function DeleteTournamentButton({ slug, title }: { slug: string; title: string }) {
  const [open, setOpen] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <>
      <button className="review" type="button" onClick={() => setOpen(true)}>
        Delete
      </button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title={`Delete ${title}?`}
        description="It will disappear from the public site, and its uploaded pictures will be removed from storage."
        confirmLabel="Delete tournament"
        tone="danger"
        onConfirm={() => {
          setOpen(false);
          formRef.current?.requestSubmit();
        }}
      />
      <form ref={formRef} action={deleteTournamentAction} className="hidden">
        <input type="hidden" name="slug" value={slug} />
      </form>
    </>
  );
}
