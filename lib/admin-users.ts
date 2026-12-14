import { createSupabase } from "@/lib/supabase/server";
import type { AdminRole } from "@/lib/admin-auth";

export type AdminUserRecord = {
  id: string;
  googleSub: string;
  email: string;
  displayName: string;
  role: AdminRole;
  active: boolean;
  createdAt: string;
};

export async function listAdminUsers(): Promise<AdminUserRecord[]> {
  const { data, error } = await createSupabase()
    .from("admin_users")
    .select("id, google_sub, email, display_name, role, active, created_at")
    .order("created_at", { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => ({
    id: String(row.id),
    googleSub: typeof row.google_sub === "string" ? row.google_sub : "",
    email: String(row.email),
    displayName: String(row.display_name ?? ""),
    role: row.role === "super_admin" || row.role === "helper" ? row.role : "admin",
    active: Boolean(row.active),
    createdAt: String(row.created_at),
  }));
}
