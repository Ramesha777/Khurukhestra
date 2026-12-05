import AdminDashboard from "@/components/admin/page";
import { SuperAdminDashboard } from "@/components/admin/super-admin-dashboard";
import { requireAdmin } from "@/lib/admin-auth";

export default async function AdminHomePage() {
  const admin = await requireAdmin();
  return admin.role === "super_admin" ? <SuperAdminDashboard admin={admin} /> : <AdminDashboard admin={admin} />;
}
