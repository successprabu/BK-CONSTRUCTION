import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import { PlaceholderBadge } from "../ui/PlaceholderBadge";

export type CardData = {
  href: string;
  title: string;
  location: string;
  image: string;
  blur?: string;
  tags: string[];
  placeholder?: boolean;
  placeholderLabel: string;
  extra?: string;
};

/** Image card with slow zoom, gold veil and sliding details on hover. */
export function ProjectCard({ card, aspect = "aspect-[4/5]", sizes = "(min-width: 1024px) 33vw, 100vw", priority = false }: { card: CardData; aspect?: string; sizes?: string; priority?: boolean }) {
  return (
    <Link href={card.href} className="theme-dark group relative block overflow-hidden rounded-md bg-raised shadow-[0_18px_40px_-22px_rgb(16_24_40/.5)]">
      <div className={`img-zoom relative ${aspect}`}>
        <Image
          src={card.image}
          alt={card.title}
          fill
          sizes={sizes}
          priority={priority}
          {...(card.blur ? { placeholder: "blur" as const, blurDataURL: card.blur } : {})}
          className="object-cover"
        />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-page via-page/30 to-transparent" />
        <div aria-hidden="true" className="absolute inset-0 bg-brand/0 mix-blend-multiply transition-colors duration-700 group-hover:bg-brand/15" />
      </div>
      <div className="absolute inset-x-0 top-0 flex flex-wrap items-center gap-2 p-5">
        {card.tags.map((t) => (
          <span key={t} className="rounded-full bg-page/55 px-3 py-1 text-[0.7rem] uppercase tracking-[0.16em] text-fg/90 backdrop-blur">
            {t}
          </span>
        ))}
        {card.placeholder && <PlaceholderBadge label={card.placeholderLabel} />}
      </div>
      <div className="absolute inset-x-0 bottom-0 p-6 md:p-7">
        <div className="flex items-end justify-between gap-4">
          <div className="transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:-translate-y-1.5 motion-reduce:transform-none">
            <h3 className="display-md text-balance">{card.title}</h3>
            <p className="mt-2 flex items-center gap-2 text-sm text-muted/80">
              <MapPin className="h-4 w-4 text-accent" aria-hidden="true" /> {card.location}
            </p>
            {card.extra && <p className="mt-1 text-sm text-accent">{card.extra}</p>}
          </div>
          <span className="flex h-12 w-12 shrink-0 translate-y-2 items-center justify-center rounded-full bg-brand text-white opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:opacity-100">
            <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
          </span>
        </div>
      </div>
    </Link>
  );
}
