import { Quote } from "lucide-react";
import { Container } from "@/components/shared/container";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { testimonials } from "@/lib/data/content";

export function Testimonials() {
  return (
    <section className="border-y border-white/10 bg-white/[0.02] py-20 sm:py-28" aria-labelledby="stories-heading">
      <Container>
        <SectionHeading
          id="stories-heading"
          eyebrow="From the lobby"
          title="What captains and organizers say after the final."
        />
        <div className="mt-12 grid gap-4 lg:grid-cols-3">
          {testimonials.map((item, index) => (
            <Reveal key={item.name} delay={index * 0.06}>
              <figure className="flex h-full flex-col rounded-2xl bg-[#0c0e16] p-6 ring-1 ring-white/10">
                <Quote className="size-5 text-red-400" />
                <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-zinc-200">&ldquo;{item.quote}&rdquo;</blockquote>
                <figcaption className="mt-6">
                  <p className="font-medium text-white">{item.name}</p>
                  <p className="text-xs text-zinc-400">{item.role}</p>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
