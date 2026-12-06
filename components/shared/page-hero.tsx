import { Container } from "@/components/shared/container";

export function PageHero({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="relative overflow-hidden border-b border-white/10 pt-28 pb-12 sm:pt-32">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_80%_0%,rgba(180,20,30,0.35),transparent_55%)]" />
      <div className="pointer-events-none absolute top-16 -right-8 hidden h-40 w-16 bg-red-700/70 [clip-path:polygon(40%_0,100%_12%,100%_88%,30%_100%)] sm:block" />
      <Container className="relative">
        <p className="font-heading text-xs font-semibold tracking-[0.28em] text-red-500 uppercase">{"// "}{eyebrow}{" //"}</p>
        <h1 className="mt-3 max-w-3xl font-heading text-4xl leading-[0.95] font-extrabold tracking-tight text-white uppercase italic sm:text-6xl">
          {title}
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-zinc-300 sm:text-base">{description}</p>
        {children}
      </Container>
    </section>
  );
}
