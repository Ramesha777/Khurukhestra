"use client";

import { useState } from "react";
import { removeAdminAccessAction } from "@/app/admin/users/actions";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

export function RemoveAdminAccess({ id, name }: { id: string; name: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="btn" type="button" onClick={() => setOpen(true)}>Remove access</button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="Remove this admin access?"
        description={`${name} will no longer be able to sign in. Their tournaments stay on the site.`}
        cancelLabel="Keep access"
        confirm={(
          <form action={removeAdminAccessAction}>
            <input type="hidden" name="id" value={id} />
            <button className="admin-sign-out" type="submit">Remove access</button>
          </form>
        )}
      />
    </>
  );
}
