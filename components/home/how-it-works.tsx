import { Gamepad2, Medal, Trophy, UserPlus, Users, Wallet } from "lucide-react";
import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { steps } from "@/lib/data/content";

const icons = [UserPlus, Users, Trophy, Wallet, Gamepad2, Medal];

export function HowItWorks() {
  return (
    <section className="py-16 sm:py-20" aria-labelledby="how-heading">
      <Container>
        <SectionHeading
          id="how-heading"
          eyebrow="How to join us"
          title="How to Join Us"
          highlight="Join Us"
          description="Six steps from a player account to the prize desk."
          align="center"
          className="max-w-3xl"
        />
        <ol className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-6">
          {steps.map((step, index) => {
            const Icon = icons[index];
            return (
              <li key={step.step} className="relative text-center">
                {index < steps.length - 1 ? (
                  <span className="absolute top-8 left-[calc(50%+2.5rem)] hidden h-px w-[calc(100%-5rem)] bg-red-800 lg:block" />
                ) : null}
                <span className="relative mx-auto grid size-16 place-items-center rounded-full bg-red-600 text-white shadow-[0_0_28px_-8px] shadow-red-600">
                  <Icon className="size-6" />
                </span>
                <h3 className="mt-4 font-heading text-base font-bold text-white">{step.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-zinc-400">{step.body}</p>
              </li>
            );
          })}
        </ol>
      </Container>
    </section>
  );
}
