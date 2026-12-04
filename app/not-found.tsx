import Link from "next/link";
import { Container } from "@/components/shared/container";
import { Button } from "@/components/ui/button";
import { ctaClass } from "@/lib/styles";

export default function NotFound() {
  return (
    <Container className="flex min-h-[70vh] flex-col items-start justify-center py-28">
      <p className="text-xs tracking-[0.22em] text-red-400 uppercase">404</p>
      <h1 className="mt-3 font-heading text-4xl text-white sm:text-5xl">This page is not on the bracket.</h1>
      <p className="mt-4 max-w-md text-sm text-zinc-400">The link may be old, or the tournament slug may have changed.</p>
      <Button className={`${ctaClass} mt-8`} asChild>
        <Link href="/tournaments">View Tournaments</Link>
      </Button>
    </Container>
  );
}
