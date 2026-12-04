import { cn } from "@/lib/utils";

export function SectionHeading({
  id,
  eyebrow,
  title,
  highlight,
  description,
  align = "left",
  className,
}: {
  id?: string;
  eyebrow: string;
  title: string;
  highlight?: string;
  description?: string;
  align?: "left" | "center";
  className?: string;
}) {
  const parts = highlight && title.includes(highlight) ? title.split(highlight) : null;

  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      <p className="font-heading text-xs font-semibold tracking-[0.22em] text-red-500 uppercase">{eyebrow}</p>
      <h2 id={id} className="mt-2 font-heading text-3xl font-extrabold tracking-tight text-white uppercase italic sm:text-4xl">
        {parts ? (
          <>
            {parts[0]}
            <span className="text-red-500">{highlight}</span>
            {parts[1]}
          </>
        ) : (
          title
        )}
      </h2>
      {description ? <p className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base">{description}</p> : null}
    </div>
  );
}
