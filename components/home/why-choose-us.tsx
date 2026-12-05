import { Activity, Gamepad2, Lock, Radio, Scale, Trophy, Users } from "lucide-react";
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
  radio: Radio,
};

export function WhatWeDeliver() {
  return (
    <section className="py-12 sm:py-16" aria-labelledby="deliver-heading">
      <Container>
        <SectionHeading
          id="deliver-heading"
          eyebrow="What we deliver"
          title="What We Deliver"
          highlight="Deliver"
          align="center"
          className="max-w-3xl"
        />
        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {whyChooseUs.map((item) => {
            const Icon = icons[item.icon];
            return (
              <article
                key={item.title}
                className="group rounded-xl bg-[#12141c] p-5 ring-1 ring-white/10 transition duration-300 hover:-translate-y-1 hover:bg-[#181b26] hover:ring-red-500/70 hover:shadow-[0_20px_44px_-28px_rgba(220,38,38,0.75)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                <span className="grid size-12 place-items-center rounded-xl bg-red-600/10 text-red-500 ring-1 ring-red-600/40 transition duration-300 group-hover:scale-105 group-hover:bg-red-600 group-hover:text-white group-hover:shadow-[0_0_24px_-6px] group-hover:shadow-red-600 motion-reduce:transition-none motion-reduce:group-hover:scale-100">
                  <Icon className="size-5 transition duration-300 group-hover:scale-110 group-hover:-rotate-12 motion-reduce:transition-none motion-reduce:group-hover:rotate-0" />
                </span>
                <h3 className="mt-4 font-heading text-lg leading-tight font-bold text-white">{item.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-zinc-400">{item.body}</p>
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
