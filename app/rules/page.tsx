import type { Metadata } from "next";
import { Container } from "@/components/shared/container";
import { PageHero } from "@/components/shared/page-hero";
import { platformRules } from "@/lib/data/content";

export const metadata: Metadata = {
  title: "Rules",
  description: "Platform rules for Khurukshetra accounts, registration, match play, conduct, fair play, and prizes.",
};

export default function RulesPage() {
  return (
    <>
      <PageHero
        eyebrow="Support"
        title="Platform rules"
        description="These rules sit under every event. A tournament page can add format-specific rules. If the two ever disagree, the event page wins for that event and these rules still govern conduct."
      />
      <Container className="grid gap-4 py-14 lg:grid-cols-2">
        {platformRules.map((section) => (
          <section key={section.title} className="rounded-2xl bg-white/[0.03] p-6 ring-1 ring-white/10">
            <h2 className="font-heading text-2xl text-white">{section.title}</h2>
            <ul className="mt-4 space-y-3">
              {section.points.map((point) => (
                <li key={point} className="flex gap-3 text-sm leading-relaxed text-zinc-300">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-red-600" aria-hidden />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </Container>
    </>
  );
}
