import { PendingLink } from "@/components/pending-link";
import { StatusBadge } from "@/components/shared/status-badge";
import gameArtwork from "@/components/images/image.png";
import type { RegistrationGameCard } from "@/lib/admin/registrations";
import { formatDate } from "@/lib/format";

const artworkPanel: Record<string, number> = {
  "pubg-mobile": 0,
  "free-fire": 1,
  efootball: 2,
  tekken: 3,
  valorant: 4,
  "cod-mobile": 5,
};

export function RegistrationGameCards({ cards }: { cards: RegistrationGameCard[] }) {
  if (!cards.length) {
    return (
      <section className="card">
        <p className="muted">No teams have registered yet.</p>
      </section>
    );
  }

  return (
    <div className="game-reg-grid">
      {cards.map((card) => (
        <PendingLink key={card.id} href={`/admin/registrations?game=${card.id}`} className="card game-reg-card">
          <div
            className="game-reg-art"
            style={
              card.bannerUrl
                ? { background: card.accent }
                : artworkPanel[card.id] === undefined
                  ? { background: card.accent }
                  : {
                      backgroundColor: card.accent,
                      backgroundImage: `linear-gradient(0deg, rgb(0 0 0 / 28%), rgb(0 0 0 / 4%)), url(${gameArtwork.src})`,
                      backgroundSize: "100% 100%, 600% auto",
                      backgroundPosition: `center, ${artworkPanel[card.id] * 20}% center`,
                    }
            }
          >
            {card.bannerUrl ? <img src={card.bannerUrl} alt="" /> : null}
          </div>
          <div className="game-reg-body">
            <h3>{card.name}</h3>
            <p>
              {card.count} {card.count === 1 ? "registration" : "registrations"}
            </p>
            <ul className="game-reg-events">
              {card.tournaments.map((event) => (
                <li key={event.title}>
                  <strong>{event.title}</strong>
                  <span>{event.deadline ? `Closes ${formatDate(event.deadline)}` : "No closing date"}</span>
                  <StatusBadge status={event.status} />
                </li>
              ))}
            </ul>
          </div>
        </PendingLink>
      ))}
    </div>
  );
}
