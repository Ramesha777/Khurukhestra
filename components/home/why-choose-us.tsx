import { Activity, Gamepad2, Lock, Scale, Trophy, Users } from "lucide-react";
import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { whyChooseUs } from "@/lib/data/content";

const icons = {
  trophy: Trophy,
  scale: Scale,
  activity: Activity,
  lock: Lock,
  users: Users,
  gamepad: Gamepad2,
};

export function WhatWeDeliver() {
  return (
    <section className="py-16 sm:py-20" aria-labelledby="deliver-heading">
      <Container>
        <SectionHeading
          id="deliver-heading"
          eyebrow="What we deliver"
          title="What We Deliver"
          highlight="Deliver"
          align="center"
          className="max-w-3xl"
        />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {whyChooseUs.map((item) => {
            const Icon = icons[item.icon];
            return (
              <article
                key={item.title}
                className="group rounded-2xl bg-[#12141c] p-7 ring-1 ring-white/10 transition duration-300 hover:-translate-y-1.5 hover:bg-[#181b26] hover:ring-red-500/70 hover:shadow-[0_28px_60px_-28px_rgba(220,38,38,0.75)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-8"
              >
                <span className="grid size-16 place-items-center rounded-2xl bg-red-600/10 text-red-500 ring-1 ring-red-600/40 transition duration-300 group-hover:scale-110 group-hover:bg-red-600 group-hover:text-white group-hover:shadow-[0_0_28px_-6px] group-hover:shadow-red-600 motion-reduce:transition-none motion-reduce:group-hover:scale-100">
                  <Icon className="size-7 transition duration-300 group-hover:scale-110 group-hover:-rotate-12 motion-reduce:transition-none motion-reduce:group-hover:rotate-0" />
                </span>
                <h3 className="mt-6 font-heading text-2xl leading-tight font-bold text-white">{item.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-zinc-400">{item.body}</p>
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
