"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { bootstrapAdminEmails, requireSuperAdmin, type AdminRole } from "@/lib/admin-auth";
import { createSupabase } from "@/lib/supabase/server";

export type AddAdminState = { error: string; message: string };

export async function addAdminUserAction(_state: AddAdminState, formData: FormData): Promise<AddAdminState> {
  await requireSuperAdmin();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const role = String(formData.get("role") ?? "admin") as AdminRole;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Enter a valid Google account email.", message: "" };
  if (role !== "admin" && role !== "super_admin") return { error: "Choose a valid access level.", message: "" };

  const { error } = await createSupabase().from("admin_users").insert({ email, role, active: true });
  if (error) {
    if (error.code === "23505") return { error: "That email already has an access record.", message: "" };
    console.error(error);
    return { error: "Admin access could not be added.", message: "" };
  }
  revalidatePath("/admin/users");
  revalidatePath("/admin");
  redirect("/admin/users?added=1");
}

export async function updateAdminUserAction(formData: FormData): Promise<void> {
  const current = await requireSuperAdmin();
  const id = String(formData.get("id") ?? "");
  const role = String(formData.get("role") ?? "") as AdminRole;
  const active = formData.get("active") === "on";
  if (!id || (role !== "admin" && role !== "super_admin")) redirect("/admin/users?error=invalid");

  const supabase = createSupabase();
  const { data: target, error: loadError } = await supabase.from("admin_users").select("id, email, role, active").eq("id", id).maybeSingle();
  if (loadError || !target) redirect("/admin/users?error=missing");
  if (target.role === "helper") redirect("/admin/users?error=helper");
  if (bootstrapAdminEmails().has(String(target.email).toLowerCase()) && (role !== "super_admin" || !active)) {
    redirect("/admin/users?error=bootstrap");
  }

  if (String(target.id) === current.id && (role !== "super_admin" || !active)) {
    const { count, error } = await supabase.from("admin_users").select("id", { count: "exact", head: true }).eq("role", "super_admin").eq("active", true);
    if (error || (count ?? 0) <= 1) redirect("/admin/users?error=last-superadmin");
  }

  const { error } = await supabase.from("admin_users").update({ role, active, updated_at: new Date().toISOString() }).eq("id", id);
  if (error) {
    console.error(error);
    redirect("/admin/users?error=save");
  }
  revalidatePath("/admin/users");
  revalidatePath("/admin");
  redirect("/admin/users?saved=1");
}

export async function removeAdminAccessAction(formData: FormData): Promise<void> {
  const current = await requireSuperAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) redirect("/admin/users?error=missing");
  if (id === current.id) redirect("/admin/users?error=self");

  const supabase = createSupabase();
  const { data: target, error: loadError } = await supabase.from("admin_users").select("id, email, role, active").eq("id", id).maybeSingle();
  if (loadError || !target) redirect("/admin/users?error=missing");
  if (target.role === "helper") redirect("/admin/users?error=helper");
  if (bootstrapAdminEmails().has(String(target.email).toLowerCase())) redirect("/admin/users?error=bootstrap");
  if (target.role === "super_admin" && target.active) {
    const { count, error } = await supabase.from("admin_users").select("id", { count: "exact", head: true }).eq("role", "super_admin").eq("active", true);
    if (error || (count ?? 0) <= 1) redirect("/admin/users?error=last-superadmin");
  }

  const cleared = await supabase.from("tournaments").update({ owner_id: null }).eq("owner_id", id);
  if (cleared.error && cleared.error.code !== "42703" && !/column .* does not exist/i.test(cleared.error.message ?? "")) {
    console.error(cleared.error);
    redirect("/admin/users?error=save");
  }
  const { error } = await supabase.from("admin_users").delete().eq("id", id);
  if (error) {
    console.error(error);
    redirect("/admin/users?error=save");
  }
  revalidatePath("/admin/users");
  revalidatePath("/admin");
  revalidatePath("/admin/tournaments");
  redirect("/admin/users?removed=1");
}
