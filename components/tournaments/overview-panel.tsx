import { Mail, MessageCircle, Phone } from "lucide-react";
import { formatDate, formatDateRange, formatNpr } from "@/lib/format";
import { surfaceClass } from "@/lib/styles";
import { contactDial } from "@/lib/tournaments/form";
import type { Tournament } from "@/lib/types";

export function OverviewPanel({ tournament }: { tournament: Tournament }) {
  const dates = [
    ["Registration opens", formatDate(tournament.registrationOpens)],
    ["Registration deadline", formatDate(tournament.registrationDeadline)],
    ["Tournament dates", formatDateRange(tournament.startDate, tournament.endDate)],
    ["Prize distribution", "Within 7 days of the published final result"],
  ] as const;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.8fr)]">
      <div className="space-y-6">
        <section className={`${surfaceClass} p-6`}>
          <h3 className="font-heading text-xl text-white">About this tournament</h3>
          <p className="mt-3 text-sm leading-relaxed text-zinc-300">{tournament.description}</p>
        </section>
        <section className={`${surfaceClass} p-6`}>
          <h3 className="font-heading text-xl text-white">Prize pool breakdown</h3>
          <p className="mt-1 text-sm text-red-300">{formatNpr(tournament.prizePool)} total</p>
          <ul className="mt-5 space-y-4">
            {tournament.prizes.map((prize) => (
              <li key={prize.place}>
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="text-white">
                    {prize.place}
                    <span className="ml-2 text-zinc-400">{prize.reward}</span>
                  </span>
                  <span className="font-medium text-red-300 tabular-nums">{formatNpr(prize.amount)}</span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-red-600 to-red-500"
                    style={{ width: `${Math.max(8, (prize.amount / tournament.prizePool) * 100)}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </section>
        {tournament.sponsors?.length ? (
          <section className={`${surfaceClass} p-6`}>
            <h3 className="font-heading text-xl text-white">Tournament sponsors</h3>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {tournament.sponsors.map((sponsor, index) => (
                <div key={`${sponsor.name}-${index}`} className="flex min-w-0 items-center gap-3 rounded-lg border border-white/10 bg-white/[0.03] p-3">
                  {sponsor.logoUrl ? (
                    <img src={sponsor.logoUrl} alt="" loading="lazy" className="size-10 shrink-0 rounded-md bg-white p-1 object-contain" />
                  ) : (
                    <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-md bg-red-500/10 font-heading text-lg text-red-300">
                      {sponsor.name.slice(0, 1).toUpperCase()}
                    </span>
                  )}
                  <span className="truncate text-sm font-medium text-zinc-100">{sponsor.name}</span>
                </div>
              ))}
            </div>
          </section>
        ) : null}
      </div>
      <aside className="space-y-4">
        <section className={`${surfaceClass} p-6`}>
          <h3 className="text-xs tracking-[0.16em] text-red-400 uppercase">Registration fee</h3>
          <p className="mt-2 font-heading text-3xl text-white">{formatNpr(tournament.registrationFee)}</p>
          <p className="mt-2 text-sm text-zinc-400">Per team. The reference must include the team name.</p>
        </section>
        <section className={`${surfaceClass} p-6`}>
          <h3 className="text-xs tracking-[0.16em] text-red-400 uppercase">Important dates</h3>
          <dl className="mt-4 space-y-3">
            {dates.map(([label, value]) => (
              <div key={label} className="flex items-start justify-between gap-4 text-sm">
                <dt className="text-zinc-400">{label}</dt>
                <dd className="text-right text-zinc-100">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section className={`${surfaceClass} p-6`}>
          <h3 className="text-xs tracking-[0.16em] text-red-400 uppercase">Format and regions</h3>
          <p className="mt-3 text-sm text-white">{tournament.formatLabel}</p>
          <p className="mt-2 text-sm text-zinc-300">{tournament.regions.join(" · ")}</p>
        </section>
        <section className={`${surfaceClass} p-6`}>
          <h3 className="text-xs tracking-[0.16em] text-red-400 uppercase">Contact</h3>
          <p className="mt-3 text-sm text-zinc-300">{tournament.organizer}</p>
          <ul className="mt-3 space-y-2">
            <ContactLink href={`mailto:${tournament.contactEmail}`} icon={Mail} label="Email" value={tournament.contactEmail} />
            {tournament.contactPhone ? <ContactLink href={`tel:+${contactDial(tournament.contactPhone)}`} icon={Phone} label="Phone" value={tournament.contactPhone} /> : null}
            {tournament.contactWhatsapp ? (
              <ContactLink href={`https://wa.me/${contactDial(tournament.contactWhatsapp)}`} icon={MessageCircle} label="WhatsApp" value={tournament.contactWhatsapp} external />
            ) : null}
          </ul>
        </section>
      </aside>
    </div>
  );
}

function ContactLink({
  href,
  icon: Icon,
  label,
  value,
  external = false,
}: {
  href: string;
  icon: typeof Mail;
  label: string;
  value: string;
  external?: boolean;
}) {
  return (
    <li>
      <a className="flex items-center gap-2 text-sm text-red-400 hover:text-white" href={href} target={external ? "_blank" : undefined} rel={external ? "noreferrer" : undefined}>
        <Icon className="size-4 shrink-0" aria-hidden />
        <span className="text-zinc-500">{label}</span>
        <span className="min-w-0 truncate">{value}</span>
      </a>
    </li>
  );
}
