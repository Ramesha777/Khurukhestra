import { Container } from "@/components/shared/container";
import { partners } from "@/lib/data/content";

export function Partners() {
  return (
    <section className="py-10" aria-labelledby="partners-heading">
      <Container>
        <h2 id="partners-heading" className="text-center font-heading text-sm font-bold tracking-[0.22em] text-zinc-400 uppercase">
          Our Partners & Sponsors
        </h2>
        <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
          {partners.map((partner) => (
            <li key={partner.name} className="font-heading text-lg font-bold tracking-wide text-zinc-500 uppercase">
              {partner.name}
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
