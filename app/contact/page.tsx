import type { Metadata } from "next";
import { Mail, Phone } from "lucide-react";
import { ContactForm } from "@/components/contact/contact-form";
import { FaqBoard } from "@/components/contact/faq-board";
import { SocialLinks } from "@/components/shared/social-icons";
import { Container } from "@/components/shared/container";
import { PageHero } from "@/components/shared/page-hero";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Reach the Khurukshetra desk for tournament support, payments, partnerships, sponsorship, and technical help.",
};

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Talk to the match desk."
        description="Tournament support, payment questions, partnership requests, and sponsorship all come through this page. Include the event name if you already have one."
      />
      <Container className="grid gap-8 py-14 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <ContactForm />
        <aside className="space-y-4">
          <section className="rounded-2xl bg-white/[0.03] p-5 ring-1 ring-white/10">
            <h2 className="font-heading text-xl text-white">Contact information</h2>
            <ul className="mt-4 space-y-4 text-sm text-zinc-300">
              <li className="flex gap-3">
                <Mail className="mt-0.5 size-4 text-red-400" />
                <a href={`mailto:${site.email}`} className="hover:text-white">
                  {site.email}
                </a>
              </li>
              <li className="flex gap-3">
                <Phone className="mt-0.5 size-4 text-red-400" />
                <span>
                  <a className="block hover:text-white" href={`tel:${site.phone.replace(/\s/g, "")}`}>
                    {site.phone}
                  </a>
                  <a className="block hover:text-white" href={`tel:${site.mobile.replace(/[^\d+]/g, "")}`}>
                    {site.mobile}
                  </a>
                </span>
              </li>
            </ul>
            <p className="mt-4 text-xs text-zinc-500">{site.hours}</p>
            <SocialLinks className="mt-5" />
          </section>
        </aside>
      </Container>
      <Container className="pb-16">
        <h2 className="font-heading text-3xl text-white">FAQ</h2>
        <p className="mt-2 max-w-2xl text-sm text-zinc-400">
          Tournament support, payment issues, partnership requests, sponsorship requests, and technical support.
        </p>
        <div className="mt-6">
          <FaqBoard />
        </div>
      </Container>
    </>
  );
}
