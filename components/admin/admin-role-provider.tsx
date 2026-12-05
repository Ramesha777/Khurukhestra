"use client";

import { createContext, useContext } from "react";
import type { AdminIdentity } from "@/lib/admin-auth";

const AdminRoleContext = createContext<AdminIdentity | null>(null);

export function AdminRoleProvider({ admin, children }: { admin: AdminIdentity; children: React.ReactNode }) {
  return <AdminRoleContext.Provider value={admin}>{children}</AdminRoleContext.Provider>;
}

export function useAdminIdentity() {
  const admin = useContext(AdminRoleContext);
  if (!admin) throw new Error("AdminRoleProvider is missing from the admin layout.");
  return admin;
}
