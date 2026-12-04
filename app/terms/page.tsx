import type { Metadata } from "next";
import { Container } from "@/components/shared/container";
import { PageHero } from "@/components/shared/page-hero";
import { terms } from "@/lib/data/content";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "Terms for using Khurukshetra, entering tournaments, paying fees, and receiving prizes.",
};

export default function TermsPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal"
        title="Terms and conditions"
        description="These terms cover the Khurukshetra website and the tournament services published on it. Event-specific rules on a tournament page are part of the agreement for that event."
      />
      <Container className="max-w-3xl space-y-8 py-14">
        {terms.map((section) => (
          <section key={section.title}>
            <h2 className="font-heading text-2xl text-white">{section.title}</h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-300">{section.body}</p>
          </section>
        ))}
        <p className="text-xs text-zinc-500">Effective 4 December 2026.</p>
      </Container>
    </>
  );
}
