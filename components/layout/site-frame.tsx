"use client";

import { usePathname } from "next/navigation";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { NavigationProgress } from "@/components/navigation-progress";
import type { SiteCms } from "@/lib/site";

export function SiteFrame({ children, contact }: { children: React.ReactNode; contact: SiteCms }) {
  const pathname = usePathname();
  const bare = pathname.startsWith("/admin") || pathname === "/login";

  if (bare) {
    return (
      <div id="content">
        <NavigationProgress />
        {children}
      </div>
    );
  }

  return (
    <>
      <NavigationProgress />
      <SiteHeader />
      <main id="content">{children}</main>
      <SiteFooter contact={contact} />
    </>
  );
}
