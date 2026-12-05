"use client";

import { useEffect, useState } from "react";

function greetingFor(hour: number) {
  if (hour < 12) return "morning";
  if (hour < 17) return "afternoon";
  return "evening";
}

function firstName(name: string) {
  const normalized = name.includes("@") ? name.slice(0, name.indexOf("@")).replace(/[._+-]+/g, " ") : name;
  return normalized.trim().split(/\s+/)[0] || "Admin";
}

export function AdminGreeting({ name }: { name: string }) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const update = () => setNow(new Date());
    update();
    const interval = window.setInterval(update, 60_000);
    return () => window.clearInterval(interval);
  }, []);

  const displayName = firstName(name);
  const dateTime = now
    ? `${now.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" })} · ${now.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}`
    : "Organizer desk";

  return (
    <>
      <div className="eyebrow">{dateTime}</div>
      <h1>{now ? `Good ${greetingFor(now.getHours())}, ${displayName}` : `Welcome back, ${displayName}`} ✦</h1>
    </>
  );
}
