"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Brand } from "@/components/shared/brand";
import { cn } from "@/lib/utils";

const links = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/tournaments", label: "Tournaments" },
  { href: "/admin/registrations", label: "Registrations" },
  { href: "/admin/payments", label: "Payments" },
];

export function AdminShell({
  children,
  active,
}: {
  children: React.ReactNode;
  active?: string;
}) {
  const pathname = usePathname();

  return (
    <div className="admin-app">
      <aside className="admin-side">
        <Brand compact />
        <p className="mt-6 text-[11px] font-semibold tracking-[0.18em] text-red-400 uppercase">Organizer desk</p>
        <nav className="mt-3 flex gap-2 lg:flex-col" aria-label="Admin">
          {links.map((item) => {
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
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <Link href="/" className="mt-6 inline-block text-xs text-zinc-500 hover:text-white">
          Back to site
        </Link>
      </aside>
      <div className="admin-main">{children}</div>
    </div>
  );
}
