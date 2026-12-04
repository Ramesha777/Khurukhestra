import { Container } from "@/components/shared/container";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { offerings } from "@/lib/data/content";
import { cn } from "@/lib/utils";

export function WhatWeOffer() {
  return (
    <section className="border-y border-white/10 bg-white/[0.02] py-20 sm:py-28" aria-labelledby="offer-heading">
      <Container>
        <SectionHeading
          id="offer-heading"
          eyebrow="What we offer"
          title="Everything between the signup and the prize photo."
          description="Host the event, run the format, and leave a public record of who played and what they won."
        />
        <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {offerings.map((item, index) => (
            <Reveal key={item.title} delay={index * 0.04} className={cn(item.span)}>
              <article className="h-full rounded-2xl bg-gradient-to-br from-white/[0.07] to-white/[0.02] p-6 ring-1 ring-white/10">
                <p className="font-heading text-sm text-red-400">0{index + 1}</p>
                <h3 className="mt-3 font-heading text-2xl font-semibold text-white">{item.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
