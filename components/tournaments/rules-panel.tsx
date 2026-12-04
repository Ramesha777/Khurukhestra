import type { Tournament } from "@/lib/types";

const sections = [
  ["general", "General Rules"],
  ["registration", "Registration Rules"],
  ["gameplay", "Gameplay Rules"],
  ["disqualification", "Disqualification Rules"],
  ["conduct", "Code of Conduct"],
  ["anticheat", "Anti-cheat Rules"],
] as const;

export function RulesPanel({ tournament }: { tournament: Tournament }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {sections.map(([key, title]) => (
        <section key={key} className="rounded-2xl bg-white/[0.03] p-6 ring-1 ring-white/10">
          <h3 className="font-heading text-xl text-white">{title}</h3>
          <ul className="mt-4 space-y-3">
            {tournament.rules[key].map((rule) => (
              <li key={rule} className="flex gap-3 text-sm leading-relaxed text-zinc-300">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-red-600" aria-hidden />
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
