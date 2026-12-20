import Image from "next/image";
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
        <PendingLink key={card.id} href={`/admin/registrations?game=${encodeURIComponent(card.id)}`} className="card game-reg-card">
          <div
            className="game-reg-art"
            style={{ background: card.accent }}
          >
            {card.bannerUrl ? <img src={card.bannerUrl} alt="" /> : artworkPanel[card.id] !== undefined ? (
              <Image
                src={gameArtwork}
                alt=""
                sizes="900px"
                quality={60}
                style={{ position: "absolute", top: 0, right: "auto", bottom: "auto", left: `${artworkPanel[card.id] * -100}%`, width: "600%", height: "auto", maxWidth: "none", objectFit: "unset" }}
              />
            ) : null}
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
