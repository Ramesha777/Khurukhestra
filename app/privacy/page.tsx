import type { Metadata } from "next";
import { Container } from "@/components/shared/container";
import { PageHero } from "@/components/shared/page-hero";
import { privacy } from "@/lib/data/content";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Khurukshetra collects, publishes, and keeps roster and support information.",
};

export default function PrivacyPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal"
        title="Privacy policy"
        description="Captain names can be public. Email addresses, phone numbers, and payment references are not. This page explains the difference."
      />
      <Container className="max-w-3xl space-y-8 py-14">
        {privacy.map((section) => (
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
