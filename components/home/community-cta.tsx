import Link from "next/link";
import { Container } from "@/components/shared/container";
import { SocialIcon } from "@/components/shared/social-icons";
import { Button } from "@/components/ui/button";
import { socials } from "@/lib/site";
import { ctaClass } from "@/lib/styles";

const shown = ["discord", "facebook", "instagram", "tiktok", "youtube"] as const;

export function CommunityCta() {
  return (
    <section className="py-8 sm:py-12" aria-labelledby="community-heading">
      <Container>
        <div className="rounded-2xl border border-red-900/70 bg-[#101218] px-6 py-10 text-center sm:px-10">
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-[#5865F2] text-white">
            <SocialIcon id="discord" className="size-7" />
          </span>
          <h2 id="community-heading" className="mt-4 font-heading text-3xl font-extrabold text-white uppercase italic sm:text-4xl">
            Join Our Gaming Community
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-zinc-400">
            Be the first to get tournament updates, announcements, and connect with players across Nepal.
          </p>
          <Button className={`${ctaClass} mt-6 h-12 px-6`} asChild>
            <Link href={socials[0].href} target="_blank" rel="noreferrer">
              Join on Discord
            </Link>
          </Button>
          <ul className="mt-6 flex justify-center gap-3">
            {socials
              .filter((item) => shown.includes(item.id))
              .map((item) => (
                <li key={item.id}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={item.label}
                    className="grid size-10 place-items-center rounded-full bg-white/5 text-zinc-200 ring-1 ring-white/10 hover:bg-red-600 hover:text-white"
                  >
                    <SocialIcon id={item.id} />
                  </a>
                </li>
              ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
