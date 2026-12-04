import type { Metadata } from "next";
import { FaqBoard } from "@/components/contact/faq-board";
import { Container } from "@/components/shared/container";
import { PageHero } from "@/components/shared/page-hero";

export const metadata: Metadata = {
  title: "FAQs",
  description: "Answers for tournament registration, payments, partnerships, sponsorship, and technical support on Khurukshetra.",
};

export default function FaqPage() {
  return (
    <>
      <PageHero
        eyebrow="Support"
        title="Frequently asked questions"
        description="Start here before you write the desk. If your event is already live, include the tournament name when you contact us."
      />
      <Container className="py-14">
        <FaqBoard />
      </Container>
    </>
  );
}
