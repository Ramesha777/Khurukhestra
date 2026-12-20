import { cache } from "react";
import { redirect } from "next/navigation";
import { requireAdmin, type AdminIdentity } from "@/lib/admin-auth";
import { createSupabase } from "@/lib/supabase/server";
import { findTournament, listTournaments, ownersColumnReady } from "@/lib/tournaments/store";

export type OrganizerAccount = {
  id: string;
  email: string;
  displayName: string;
};

export type OrganizerHelper = {
  id: string;
  email: string;
  displayName: string;
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function missingTable(error: { code?: string; message?: string } | null) {
  return Boolean(error && (error.code === "PGRST205" || error.code === "42P01" || /could not find the table|schema cache/i.test(error.message ?? "")));
}

export const listOrganizerAccounts = cache(async function listOrganizerAccounts(): Promise<OrganizerAccount[]> {
  const { data, error } = await createSupabase()
    .from("admin_users")
    .select("id, email, display_name, role, active")
    .eq("active", true)
    .in("role", ["admin", "super_admin"])
    .order("email");
  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => ({
    id: String(row.id),
    email: String(row.email),
    displayName: String(row.display_name ?? ""),
  }));
});

async function membershipOrganizerIds(memberId: string) {
  const { data, error } = await createSupabase().from("organizer_members").select("organizer_id").eq("member_id", memberId);
  if (missingTable(error)) return null;
  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => String(row.organizer_id));
}

export async function managedOrganizerIds(admin: AdminIdentity) {
  if (!(await ownersColumnReady())) return null;
  const memberships = await membershipOrganizerIds(admin.id);
  const ids = new Set(admin.role === "super_admin" ? [] : memberships ?? []);
  if (admin.role === "admin" || admin.role === "super_admin") ids.add(admin.id);
  return ids;
}

export async function canManageOrganizer(admin: AdminIdentity, organizerId: string | undefined) {
  if (!(await ownersColumnReady())) return admin.role === "admin";
  if (!organizerId) return false;
  if (admin.role === "super_admin") return organizerId === admin.id;
  const ids = await managedOrganizerIds(admin);
  return Boolean(ids?.has(organizerId));
}

export async function listManagedTournaments(admin: AdminIdentity) {
  const events = await listTournaments();
  if (!(await ownersColumnReady())) return admin.role === "admin" ? events : [];
  if (admin.role === "super_admin") return events.filter((event) => event.ownerId === admin.id);
  const ids = await managedOrganizerIds(admin);
  return events.filter((event) => Boolean(event.ownerId && ids?.has(event.ownerId)));
}

export async function requireTournamentManager(slug: string) {
  const admin = await requireAdmin();
  const tournament = await findTournament(slug);
  if (!tournament || !(await canManageOrganizer(admin, tournament.ownerId))) redirect("/admin/tournaments");
  return { admin, tournament };
}

export function canAssignOrganizer(admin: AdminIdentity, ownerId: string | undefined) {
  return (admin.role === "admin" || admin.role === "super_admin") && Boolean(ownerId) && ownerId === admin.id;
}

export function canDeleteTournament(admin: AdminIdentity, ownerId: string | undefined) {
  return canAssignOrganizer(admin, ownerId);
}

export async function listOrganizerHelpers(organizerId: string): Promise<OrganizerHelper[]> {
  const members = await createSupabase().from("organizer_members").select("member_id").eq("organizer_id", organizerId);
  if (missingTable(members.error) || members.error || !members.data?.length) return [];
  const ids = members.data.map((row) => String(row.member_id));
  const users = await createSupabase().from("admin_users").select("id, email, display_name").in("id", ids);
  if (users.error) return [];
  return (users.data ?? []).map((row) => ({
    id: String(row.id),
    email: String(row.email),
    displayName: String(row.display_name ?? ""),
  }));
}

export async function inviteOrganizerHelper(actor: AdminIdentity, organizerId: string, email: string) {
  const normalized = email.trim().toLowerCase();
  if (actor.role !== "admin" || !canAssignOrganizer(actor, organizerId)) return { error: "Only the organiser can invite a helper." };
  if (!emailPattern.test(normalized)) return { error: "Enter a valid Google account email." };
  if (normalized === actor.email && actor.id === organizerId) return { error: "You already manage these tournaments." };

  const supabase = createSupabase();
  const accounts = await listOrganizerAccounts();
  if (!accounts.some((account) => account.id === organizerId)) return { error: "Choose an organiser before inviting helpers." };

  const existing = await supabase.from("admin_users").select("id, email, role, active").eq("email", normalized).maybeSingle();
  if (existing.error) return { error: "The helper could not be invited." };
  if (existing.data?.role === "super_admin") return { error: "A Super Admin manages the tournaments they create." };
  if (existing.data && String(existing.data.id) === organizerId) return { error: "That account is already the organiser." };

  let memberId = existing.data ? String(existing.data.id) : "";
  if (!existing.data) {
    const created = await supabase.from("admin_users").insert({ email: normalized, role: "helper", active: true }).select("id").single();
    if (created.error) {
      if (created.error.code === "23514") return { error: "Apply the organizer migration in Supabase before inviting helpers." };
      return { error: "The helper could not be invited." };
    }
    memberId = String(created.data.id);
  } else if (!existing.data.active) {
    const activated = await supabase.from("admin_users").update({ active: true, updated_at: new Date().toISOString() }).eq("id", existing.data.id);
    if (activated.error) return { error: "The helper could not be invited." };
  }

  const joined = await supabase.from("organizer_members").insert({ organizer_id: organizerId, member_id: memberId });
  if (joined.error) {
    if (missingTable(joined.error) || joined.error.code === "23514") return { error: "Apply the organizer migration in Supabase before inviting helpers." };
    if (joined.error.code === "23505") return { error: "That person already helps this organiser." };
    return { error: "The helper could not be invited." };
  }
  return { error: "", message: `${normalized} can sign in with Google and manage this organiser’s tournaments.` };
}

export async function removeOrganizerHelper(actor: AdminIdentity, organizerId: string, memberId: string) {
  if (actor.role !== "admin" || !canAssignOrganizer(actor, organizerId)) return { error: "Only the organiser can remove a helper." };
  const supabase = createSupabase();
  const member = await supabase.from("admin_users").select("id, role").eq("id", memberId).maybeSingle();
  if (member.error) return { error: "The helper could not be removed." };
  const removed = await supabase.from("organizer_members").delete().eq("organizer_id", organizerId).eq("member_id", memberId);
  if (removed.error) return { error: "The helper could not be removed." };
  if (member.data?.role !== "helper") return { error: "" };

  const remaining = await supabase.from("organizer_members").select("organizer_id").eq("member_id", memberId);
  if (remaining.error || (remaining.data?.length ?? 0) > 0) return { error: "" };
  const cleared = await supabase.from("tournaments").update({ owner_id: null }).eq("owner_id", memberId);
  if (cleared.error && cleared.error.code !== "42703" && !/column .* does not exist/i.test(cleared.error.message ?? "")) {
    return { error: "The helper could not be removed." };
  }
  const deleted = await supabase.from("admin_users").delete().eq("id", memberId).eq("role", "helper");
  if (deleted.error) return { error: "The helper could not be removed." };
  return { error: "" };
}
