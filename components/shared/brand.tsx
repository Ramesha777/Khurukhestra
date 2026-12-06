import Link from "next/link";
import { cn } from "@/lib/utils";

export function Brand({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2.5", className)} aria-label="Khurukshetra home">
      <img src="/khurukshetra-mark.svg" alt="" aria-hidden="true" width={42} height={42} className="size-10 shrink-0 drop-shadow-[0_0_16px_rgba(239,51,64,0.28)]" />
      <span className="leading-none">
        <span className="block font-heading text-sm font-bold tracking-[0.06em] text-white uppercase sm:text-[0.95rem]">Khurukshetra</span>
        {compact ? null : (
          <span className="mt-0.5 block text-[9px] tracking-[0.22em] text-zinc-500 uppercase">Esports platform</span>
        )}
      </span>
    </Link>
  );
}
