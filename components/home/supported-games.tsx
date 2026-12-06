import Image from "next/image";
import banner from "@/components/images/image.png";
import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { getGame } from "@/lib/data/games";
import type { GameId } from "@/lib/types";

const poster: GameId[] = ["pubg-mobile", "free-fire", "efootball", "tekken", "valorant", "cod-mobile"];

export function SupportedGames() {
  return (
    <section className="py-6 sm:py-10" aria-labelledby="games-heading">
      <Container>
        <SectionHeading
          id="games-heading"
          eyebrow="Supported games"
          title="Supported Games"
          highlight="Games"
          align="center"
          className="max-w-3xl"
        />
      </Container>
      <div className="marquee mt-8 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_5%,black_95%,transparent)]">
        <ul className="marquee-track flex w-max gap-4 px-2">
          {[0, 1].map((copy) =>
            poster.map((id, index) => {
              const game = getGame(id);
              return (
                <li key={`${id}-${copy}`} aria-hidden={copy === 1 ? true : undefined}>
                  <figure className="relative h-72 w-52 overflow-hidden rounded-2xl ring-1 ring-white/15 sm:h-80 sm:w-60">
                    <Image
                      src={banner}
                      alt=""
                      sizes="1500px"
                      quality={60}
                      className="pointer-events-none absolute h-auto w-[600%] max-w-none"
                      style={{ left: `${-index * 100}%`, top: "-18%" }}
                    />
                    <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/80 to-transparent px-3 pt-10 pb-3 text-center font-heading text-lg font-bold tracking-wide text-white uppercase">
                      {game.name}
                    </figcaption>
                  </figure>
                </li>
              );
            }),
          )}
        </ul>
      </div>
    </section>
  );
}
