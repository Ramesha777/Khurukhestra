import { socials, type SiteCms, type SocialId } from "@/lib/site";
import { cn } from "@/lib/utils";

export function SocialIcon({ id, className }: { id: SocialId; className?: string }) {
  const props = {
    viewBox: "0 0 24 24",
    className: cn("size-4", className),
    fill: "currentColor",
    "aria-hidden": true as const,
  };

  if (id === "discord") {
    return (
      <svg {...props}>
        <path d="M19.27 5.33A17.2 17.2 0 0 0 15.1 4l-.45.9a15.7 15.7 0 0 1 4.02 1.55 16.5 16.5 0 0 0-13.34 0A12 12 0 0 1 9.35 4.9L8.9 4a17.2 17.2 0 0 0-4.17 1.33C2.15 9.4 1.4 13.36 1.78 17.27A17.4 17.4 0 0 0 6.9 19.8l.9-1.22a11.4 11.4 0 0 1-1.42-.68l.28-.22c2.8 1.3 5.96 1.3 8.68 0l.28.22c-.45.27-.93.5-1.42.68l.9 1.22a17.4 17.4 0 0 0 5.12-2.53c.46-4.5-.74-8.42-1.15-11.94ZM8.62 14.7c-.98 0-1.78-.9-1.78-2s.8-2 1.78-2 1.8.9 1.78 2c0 1.1-.8 2-1.78 2Zm6.76 0c-.98 0-1.78-.9-1.78-2s.8-2 1.78-2 1.8.9 1.78 2c0 1.1-.78 2-1.78 2Z" />
      </svg>
    );
  }

  if (id === "facebook") {
    return (
      <svg {...props}>
        <path d="M14.5 8.5V6.8c0-.7.5-1 1.2-1H17V3h-2.1C12.2 3 11 4.4 11 6.6v1.9H9v2.8h2V21h3.5v-9.7h2.3l.4-2.8h-2.7Z" />
      </svg>
    );
  }

  if (id === "instagram") {
    return (
      <svg {...props}>
        <path d="M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5Zm8 1.8H8A3.2 3.2 0 0 0 4.8 8v8A3.2 3.2 0 0 0 8 19.2h8a3.2 3.2 0 0 0 3.2-3.2V8A3.2 3.2 0 0 0 16 4.8ZM12 8.2A3.8 3.8 0 1 1 8.2 12 3.8 3.8 0 0 1 12 8.2Zm0 1.6A2.2 2.2 0 1 0 14.2 12 2.2 2.2 0 0 0 12 9.8ZM17.35 7.15a.9.9 0 1 1-.9-.9.9.9 0 0 1 .9.9Z" />
      </svg>
    );
  }

  if (id === "tiktok") {
    return (
      <svg {...props}>
        <path d="M14.2 3h2.1a5.4 5.4 0 0 0 3.7 3.4v2.2a7.6 7.6 0 0 1-3.7-1.1v6.7a5.9 5.9 0 1 1-5.9-5.9c.3 0 .6 0 .9.1v2.4a3.5 3.5 0 1 0 2.5 3.4V3Z" />
      </svg>
    );
  }

  return (
    <svg {...props}>
      <path d="M22 12.2s0-3.2-.4-4.6a3 3 0 0 0-2.1-2.1C17.9 5 12 5 12 5s-5.9 0-7.5.5a3 3 0 0 0-2.1 2.1C2 9 2 12.2 2 12.2s0 3.2.4 4.6a3 3 0 0 0 2.1 2.1C6.1 21.4 12 21.4 12 21.4s5.9 0 7.5-.5a3 3 0 0 0 2.1-2.1c.4-1.4.4-4.6.4-4.6ZM10 15.5v-6.6l5.2 3.3L10 15.5Z" />
    </svg>
  );
}

export function SocialLinks({
  ids,
  className,
  iconClassName,
  hrefs,
}: {
  ids?: SocialId[];
  className?: string;
  iconClassName?: string;
  hrefs?: Pick<SiteCms, SocialId>;
}) {
  const items = socials
    .filter((item) => !ids || ids.includes(item.id))
    .map((item) => ({ ...item, href: hrefs ? hrefs[item.id] : item.href }))
    .filter((item) => item.href);

  return (
    <ul className={cn("flex flex-wrap items-center gap-2", className)}>
      {items.map((item) => (
        <li key={item.id}>
          <a
            href={item.href}
            target="_blank"
            rel="noreferrer"
            aria-label={item.label}
            className="grid size-10 place-items-center rounded-full bg-white/5 text-zinc-200 ring-1 ring-white/10 transition hover:bg-red-600 hover:text-white"
          >
            <SocialIcon id={item.id} className={iconClassName} />
          </a>
        </li>
      ))}
    </ul>
  );
}
