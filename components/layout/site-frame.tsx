"use client";

import { usePathname } from "next/navigation";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { NavigationProgress } from "@/components/navigation-progress";

export function SiteFrame({ children }: { children: React.ReactNode }) {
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
      <SiteFooter />
    </>
  );
}
