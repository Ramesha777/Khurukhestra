"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin-auth";
import { inviteOrganizerHelper, removeOrganizerHelper } from "@/lib/organizers";

export type InviteHelperState = { error: string; message: string };

export async function inviteOrganizerHelperAction(_state: InviteHelperState, formData: FormData): Promise<InviteHelperState> {
  const admin = await requireAdmin();
  const organizerId = String(formData.get("organizerId") ?? "");
  const result = await inviteOrganizerHelper(admin, organizerId, String(formData.get("email") ?? ""));
  if (!result.error) {
    revalidatePath("/admin/users");
    revalidatePath("/admin/helpers");
    redirect("/admin/helpers?invited=1");
  }
  return { error: result.error, message: result.message ?? "" };
}

export async function removeOrganizerHelperAction(formData: FormData) {
  const admin = await requireAdmin();
  const organizerId = String(formData.get("organizerId") ?? "");
  const result = await removeOrganizerHelper(admin, organizerId, String(formData.get("memberId") ?? ""));
  if (result.error) redirect("/admin/helpers?error=helper");
  revalidatePath("/admin/users");
  revalidatePath("/admin/helpers");
  redirect("/admin/helpers?removed=1");
}
