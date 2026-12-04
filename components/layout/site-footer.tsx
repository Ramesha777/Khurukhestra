import Link from "next/link";
import { Mail, Phone } from "lucide-react";
import { Brand } from "@/components/shared/brand";
import { Container } from "@/components/shared/container";
import { SocialLinks } from "@/components/shared/social-icons";
import { footerPlatform, footerSupport, site } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="border-t border-white/10 bg-[#07080c]">
      <Container className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Brand />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-zinc-400">
            Nepal&apos;s premier esports tournament platform. Organizing competitive, fair, and engaging tournaments for the gaming community.
          </p>
        </div>

        <div className="lg:col-span-2">
          <h2 className="font-heading text-sm font-bold tracking-wide text-white uppercase">Platform</h2>
          <ul className="mt-4 space-y-2">
            {footerPlatform.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-sm text-zinc-400 hover:text-white">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-2">
          <h2 className="font-heading text-sm font-bold tracking-wide text-white uppercase">Support</h2>
          <ul className="mt-4 space-y-2">
            {footerSupport.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-sm text-zinc-400 hover:text-white">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-2">
          <h2 className="font-heading text-sm font-bold tracking-wide text-white uppercase">Contact Us</h2>
          <ul className="mt-4 space-y-3 text-sm text-zinc-400">
            <li className="flex gap-2">
              <Mail className="mt-0.5 size-4 shrink-0 text-red-500" />
              <a className="hover:text-white" href={`mailto:${site.email}`}>
                {site.email}
              </a>
            </li>
            <li className="flex gap-2">
              <Phone className="mt-0.5 size-4 shrink-0 text-red-500" />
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
        </div>

        <div className="lg:col-span-2">
          <h2 className="font-heading text-sm font-bold tracking-wide text-white uppercase">Follow Us</h2>
          <SocialLinks className="mt-4" />
        </div>
      </Container>
      <div className="border-t border-white/10">
        <Container className="flex flex-col gap-2 py-4 text-xs text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Khurukshetra. All rights reserved.</p>
          <p>Match desk hours: {site.hours}</p>
        </Container>
      </div>
    </footer>
  );
}
