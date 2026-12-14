"use client";

import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ClipboardList, FileText, LayoutDashboard, Menu, ShieldCheck, Trophy, UserPlus, WalletCards, X } from "lucide-react";
import { useAdminIdentity } from "@/components/admin/admin-role-provider";
import { Brand } from "@/components/shared/brand";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

const links = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/tournaments", label: "Tournaments", icon: Trophy },
  { href: "/admin/registrations", label: "Registrations", icon: ClipboardList },
  { href: "/admin/payments", label: "Payments", icon: WalletCards },
];

const helperLink = { href: "/admin/helpers", label: "Helpers", icon: UserPlus };

export function AdminShell({
  children,
  active,
}: {
  children: React.ReactNode;
  active?: string;
}) {
  const pathname = usePathname();
  const admin = useAdminIdentity();
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [signOutOpen, setSignOutOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const navigation = admin.role === "helper"
    ? links
    : admin.role === "super_admin"
      ? [...links, helperLink, { href: "/admin/cms", label: "CMS", icon: FileText }, { href: "/admin/users", label: "Admin access", icon: ShieldCheck }]
      : [...links, helperLink];
  const displayName = admin.displayName || admin.email;
  const initials = displayName.trim().split(/\s+/).slice(0, 2).map((part) => part[0] ?? "").join("").toUpperCase() || "A";
  const avatarUrl = admin.avatarUrl.startsWith("https://") ? admin.avatarUrl : "";

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  return (
    <div className="admin-app">
      <aside className="admin-side">
        <Brand compact />
        <p className="mt-6 text-[11px] font-semibold tracking-[0.18em] text-red-400 uppercase">Organizer desk</p>
        <button
          type="button"
          className="admin-mobile-menu"
          aria-label={menuOpen ? "Close admin navigation" : "Open admin navigation"}
          aria-expanded={menuOpen}
          aria-controls="admin-primary-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={19} aria-hidden="true" /> : <Menu size={19} aria-hidden="true" />}
        </button>
        <nav id="admin-primary-navigation" className={menuOpen ? "is-open" : undefined} aria-label="Admin">
          {navigation.map((item) => {
            const current =
              active === item.label ||
              (item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={current ? "page" : undefined}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm text-zinc-300 hover:bg-white/5 hover:text-white",
                  current && "bg-red-600 text-white",
                )}
                onClick={() => setMenuOpen(false)}
              >
                <item.icon size={16} strokeWidth={1.8} aria-hidden="true" className="shrink-0" />
                {item.label}
                <NavPending />
              </Link>
            );
          })}
        </nav>
        <Link href="/" className="admin-back-link mt-6 inline-block text-xs text-zinc-500 hover:text-white">
          Back to site
        </Link>
        <div className="admin-account">
          <div className="flex min-w-0 items-center gap-3">
            {avatarUrl && !avatarFailed ? (
              <img
                src={avatarUrl}
                alt=""
                referrerPolicy="no-referrer"
                onError={() => setAvatarFailed(true)}
                className="size-9 shrink-0 rounded-full border border-white/10 object-cover"
              />
            ) : (
              <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full border border-white/10 bg-white/5 text-xs font-semibold text-zinc-200">{initials}</span>
            )}
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-zinc-200">{displayName}</p>
              <p className="mt-1 text-[10px] text-zinc-500">{admin.role === "super_admin" ? "Super Admin" : admin.role === "helper" ? "Helper" : "Organiser"}</p>
            </div>
          </div>
          <button type="button" className="admin-sign-out" onClick={() => setSignOutOpen(true)}>
            Sign out
          </button>
        </div>
        <Dialog open={signOutOpen} onOpenChange={setSignOutOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Sign out of the organizer desk?</DialogTitle>
              <DialogDescription>You will need to sign in with Google again to open the admin pages.</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button type="button" variant="outline" disabled={signingOut} onClick={() => setSignOutOpen(false)}>
                Stay signed in
              </Button>
              <form action="/api/auth/logout" method="post" onSubmit={() => setSigningOut(true)}>
                <button type="submit" className="admin-sign-out" disabled={signingOut} aria-busy={signingOut}>
                  {signingOut ? "Signing out…" : "Sign out"}
                </button>
              </form>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </aside>
      <div className="admin-main">{children}</div>
    </div>
  );
}

function NavPending() {
  const { pending } = useLinkStatus();
  if (!pending) return null;
  return <span className="ml-auto size-1.5 shrink-0 animate-pulse rounded-full bg-current" aria-hidden />;
}
