"use client";

import Link, { useLinkStatus } from "next/link";
import { cn } from "@/lib/utils";

function OpeningLabel() {
  const { pending } = useLinkStatus();
  if (!pending) return null;
  return (
    <span className="absolute inset-0 z-20 grid place-items-center bg-[#07080c]/70 text-sm font-semibold text-white">
      <span className="rounded-full bg-red-600 px-3 py-1.5 shadow-lg">Opening…</span>
    </span>
  );
}

export function PendingLink({ className, children, ...props }: React.ComponentProps<typeof Link>) {
  return (
    <Link className={cn("relative", className)} {...props}>
      {children}
      <OpeningLabel />
    </Link>
  );
}
