import { CommunityCta } from "@/components/home/community-cta";
import { Container } from "@/components/shared/container";
import { PageHero } from "@/components/shared/page-hero";
import { aboutStats, goals, partners, team, timeline, values } from "@/lib/data/content";
import type { SiteCms, SocialId } from "@/lib/site";

export function AboutView({ hrefs }: { hrefs: Pick<SiteCms, SocialId> }) {
  const communities = partners.filter((item) => item.kind === "Community");
  const sponsors = partners.filter((item) => item.kind === "Sponsor");

  return (
    <>
      <PageHero
        eyebrow="About us"
        title="Building Nepal's Esports Future"
        description="Khurukshetra is the tournament desk for players who want a fair lobby, captains who want one source of truth, and organizers who are done running finals from a spreadsheet."
      />
      <Container className="space-y-20 py-16 sm:py-20">
        <section className="grid gap-6 lg:grid-cols-2">
          <article className="rounded-2xl bg-white/[0.03] p-6 ring-1 ring-white/10 sm:p-8">
            <h2 className="font-heading text-2xl text-white">Mission</h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-300">
              Make a serious tournament reachable from every province: published rules, a locked roster, a schedule that does not change in private chat, and a result that anyone can check.
            </p>
          </article>
          <article className="rounded-2xl bg-white/[0.03] p-6 ring-1 ring-white/10 sm:p-8">
            <h2 className="font-heading text-2xl text-white">Our vision</h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-300">
              A national circuit where a campus side in Butwal and a squad in Kathmandu enter the same system, play the same format, and see the same prize split.
            </p>
          </article>
        </section>

        <section className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <h2 className="font-heading text-3xl text-white">Why we started</h2>
            <p className="mt-4 text-sm leading-relaxed text-zinc-300">
              The matches were never the problem. The problem was the hour before them: room IDs in three chats, a fee that nobody could prove, and a final table that lived on someone&apos;s phone. Khurukshetra started so the competitive part could stay competitive and the admin could stay public.
            </p>
          </div>
          <div>
            <h2 className="font-heading text-3xl text-white">Our goals</h2>
            <ol className="mt-4 space-y-3">
              {goals.map((goal, index) => (
                <li key={goal} className="flex gap-3 text-sm leading-relaxed text-zinc-300">
                  <span className="font-heading text-red-400">0{index + 1}</span>
                  <span>{goal}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section>
          <h2 className="font-heading text-3xl text-white">Core values</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {values.map((value) => (
              <article key={value.title} className="rounded-2xl p-6 ring-1 ring-white/10">
                <h3 className="font-heading text-xl text-white">{value.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">{value.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section>
          <h2 className="font-heading text-3xl text-white">The circuit in numbers</h2>
          <dl className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {aboutStats.map((stat) => (
              <div key={stat.label} className="rounded-2xl bg-[#12141c] p-5 ring-1 ring-red-950">
                <dt className="text-xs tracking-wide text-zinc-400 uppercase">{stat.label}</dt>
                <dd className="mt-2 font-heading text-2xl text-white sm:text-3xl">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section>
          <h2 className="font-heading text-3xl text-white">Our journey</h2>
          <ol className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {timeline.map((item) => (
              <li key={item.year} className="rounded-2xl bg-white/[0.03] p-5 ring-1 ring-white/10">
                <p className="font-heading text-red-400">{item.year}</p>
                <h3 className="mt-2 font-heading text-xl text-white">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">{item.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section>
          <h2 className="font-heading text-3xl text-white">Organizers</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {team.map((person) => (
              <article key={person.name} className="rounded-2xl p-5 ring-1 ring-white/10">
                <div className="flex items-center gap-3">
                  <span className="grid size-12 place-items-center rounded-full bg-red-600 font-heading text-sm font-bold text-white">
                    {person.name
                      .split(" ")
                      .map((part) => part[0])
                      .join("")}
                  </span>
                  <div>
                    <h3 className="font-medium text-white">{person.name}</h3>
                    <p className="text-xs text-red-400">{person.role}</p>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-zinc-400">{person.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="grid gap-8 lg:grid-cols-2">
          <div>
            <h2 className="font-heading text-3xl text-white">Partners</h2>
            <ul className="mt-4 space-y-3">
              {communities.map((item) => (
                <li key={item.name} className="rounded-xl bg-white/[0.03] px-4 py-3 text-sm text-zinc-200 ring-1 ring-white/10">
                  {item.name}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="font-heading text-3xl text-white">Sponsors</h2>
            <ul className="mt-4 space-y-3">
              {sponsors.map((item) => (
                <li key={item.name} className="rounded-xl bg-white/[0.03] px-4 py-3 text-sm text-zinc-200 ring-1 ring-white/10">
                  {item.name}
                </li>
              ))}
            </ul>
          </div>
        </section>
      </Container>
      <CommunityCta hrefs={hrefs} />
    </>
  );
}
