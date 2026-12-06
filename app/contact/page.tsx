import type { Metadata } from "next";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { ContactForm } from "@/components/contact/contact-form";
import { FaqBoard } from "@/components/contact/faq-board";
import { SocialLinks } from "@/components/shared/social-icons";
import { Container } from "@/components/shared/container";
import { PageHero } from "@/components/shared/page-hero";
import { dialDigits } from "@/lib/site";
import { readSiteCms } from "@/lib/site-cms";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Reach the Khurukshetra desk for tournament support, payments, partnerships, sponsorship, and technical help.",
};

export default async function ContactPage() {
  const contact = await readSiteCms();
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
                <a href={`mailto:${contact.email}`} className="hover:text-white">
                  {contact.email}
                </a>
              </li>
              {contact.phone || contact.mobile ? (
                <li className="flex gap-3">
                  <Phone className="mt-0.5 size-4 text-red-400" />
                  <span>
                    {contact.phone ? <a className="block hover:text-white" href={`tel:+${dialDigits(contact.phone)}`}>{contact.phone}</a> : null}
                    {contact.mobile ? <a className="block hover:text-white" href={`tel:+${dialDigits(contact.mobile)}`}>{contact.mobile}</a> : null}
                  </span>
                </li>
              ) : null}
              {contact.whatsapp ? (
                <li className="flex gap-3">
                  <MessageCircle className="mt-0.5 size-4 text-red-400" />
                  <a className="hover:text-white" href={`https://wa.me/${dialDigits(contact.whatsapp)}`} target="_blank" rel="noreferrer">
                    {contact.whatsapp}
                  </a>
                </li>
              ) : null}
            </ul>
            <p className="mt-4 text-xs text-zinc-500">{contact.hours}</p>
            <SocialLinks
              className="mt-5"
              hrefs={{
                discord: contact.discord,
                facebook: contact.facebook,
                instagram: contact.instagram,
                tiktok: contact.tiktok,
                youtube: contact.youtube,
              }}
            />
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
