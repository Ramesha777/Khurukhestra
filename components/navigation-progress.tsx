"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export function NavigationProgress() {
  const pathname = usePathname();
  const [label, setLabel] = useState("");

  useEffect(() => {
    setLabel("");
  }, [pathname]);

  useEffect(() => {
    function start(next: string) {
      setLabel(next);
    }

    function onClick(event: MouseEvent) {
      if (event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as Element | null)?.closest("a");
      if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) return;
      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#")) return;
      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      start(url.pathname.startsWith("/api/auth/google") ? "Opening Google…" : "Loading…");
    }

    function onSubmit(event: Event) {
      const form = event.target;
      if (!(form instanceof HTMLFormElement)) return;
      const action = form.getAttribute("action") ?? "";
      if (!action.includes("/api/auth/logout")) return;
      start("Signing out…");
    }

    document.addEventListener("click", onClick);
    document.addEventListener("submit", onSubmit);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("submit", onSubmit);
    };
  }, []);

  useEffect(() => {
    document.body.classList.toggle("is-route-pending", Boolean(label));
    if (!label) return () => document.body.classList.remove("is-route-pending");
    const timer = window.setTimeout(() => setLabel(""), 20000);
    return () => {
      window.clearTimeout(timer);
      document.body.classList.remove("is-route-pending");
    };
  }, [label]);

  if (!label) return null;

  return (
    <>
      <div className="route-progress" aria-hidden />
      <p className="route-progress-label" role="status" aria-live="polite">
        {label}
      </p>
    </>
  );
}
