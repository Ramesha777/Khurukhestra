import Link from "next/link";
import { cn } from "@/lib/utils";

export function Brand({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2.5", className)} aria-label="Khurukshetra home">
      <span className="grid size-9 place-items-center bg-red-600 font-heading text-lg font-extrabold text-white shadow-[0_0_22px_-6px] shadow-red-600 [clip-path:polygon(18%_0,100%_0,100%_80%,80%_100%,0_100%,0_20%)]">
        K
      </span>
      <span className="leading-none">
        <span className="block font-heading text-sm font-bold tracking-[0.06em] text-white uppercase sm:text-[0.95rem]">Khurukshetra</span>
        {compact ? null : (
          <span className="mt-0.5 block text-[9px] tracking-[0.22em] text-zinc-500 uppercase">Esports platform</span>
        )}
      </span>
    </Link>
  );
}
