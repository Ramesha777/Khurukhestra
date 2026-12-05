"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Coins, Trophy, Users, Medal } from "lucide-react";
import banner from "@/components/images/image.png";
import { Container } from "@/components/shared/container";
import { Button } from "@/components/ui/button";
import { heroStats } from "@/lib/data/content";
import { formatNumber } from "@/lib/format";
import { ctaClass } from "@/lib/styles";

const statIcons = {
  events: Trophy,
  prize: Coins,
  players: Users,
  winners: Medal,
} as const;

function Counter({ value, prefix = "", suffix = "" }: { value: number; prefix?: string; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [reduce, setReduce] = useState(false);
  const [inView, setInView] = useState(false);
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduce(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) setInView(true);
    }, { threshold: 0.6 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;
    if (reduce) {
      setDisplay(value);
      return;
    }
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / 1200);
      const eased = 1 - (1 - progress) ** 3;
      setDisplay(Math.round(value * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, reduce, value]);

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {formatNumber(display)}
      {suffix}
    </span>
  );
}

export function Hero() {
  return (
    <section className="relative flex min-h-[720px] flex-col overflow-hidden pt-16 lg:min-h-[820px]">
      <div className="absolute inset-0">
        <Image
          src={banner}
          alt="Khurukshetra esports banner"
          fill
          priority
          sizes="100vw"
          quality={90}
          className="object-cover object-[center_30%]"
        />
      </div>
      <div className="absolute inset-0 bg-gradient-to-r from-[#07080c]/95 via-[#07080c]/35 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#07080c] via-transparent to-[#07080c]/30" />

      <Container className="relative flex flex-1 items-center">
        <div className="max-w-xl py-12 sm:py-16">
          <p className="font-heading text-xs font-semibold tracking-[0.28em] text-red-500 uppercase sm:text-sm">
            // Nepal&apos;s esports tournament platform //
          </p>
          <h1 className="mt-4 max-w-3xl font-heading text-5xl leading-[0.9] font-extrabold tracking-tight text-white uppercase italic sm:text-6xl lg:text-7xl">
            Compete. Conquer.
            <span className="mt-1 block">
              Become a <span className="text-red-500">Champion.</span>
            </span>
          </h1>
          <p className="mt-5 max-w-xl text-sm leading-relaxed text-zinc-300 sm:text-base">
            Join Nepal&apos;s premier esports tournament platform and compete for glory, recognition, and exciting prize pools.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button className={`${ctaClass} h-12 px-6 shadow-[0_10px_30px_-12px] shadow-red-600`} asChild>
              <Link href="/tournaments">
                View Tournaments
                <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
      </Container>

      <Container className="relative z-10 pb-8">
        <dl className="grid grid-cols-2 divide-x divide-y divide-white/10 overflow-hidden rounded-xl border border-red-950 bg-[#101218]/95 shadow-[0_20px_60px_-30px_rgba(0,0,0,0.8)] lg:grid-cols-4 lg:divide-y-0">
          {heroStats.map((stat) => {
            const Icon = statIcons[stat.id];
            return (
              <div key={stat.id} className="flex items-center gap-3 px-4 py-4 sm:px-5">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-red-600/15 text-red-500 ring-1 ring-red-600/40">
                  <Icon className="size-4" />
                </span>
                <div>
                  <dt className="text-[11px] text-zinc-400">{stat.label}</dt>
                  <dd className="font-heading text-lg font-bold text-white sm:text-xl">
                    <Counter
                      value={stat.value}
                      prefix={"prefix" in stat ? stat.prefix : ""}
                      suffix={"suffix" in stat ? stat.suffix : ""}
                    />
                  </dd>
                </div>
              </div>
            );
          })}
        </dl>
      </Container>
    </section>
  );
}
