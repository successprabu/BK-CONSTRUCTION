import Image from "next/image";
import { Reveal, RevealText } from "../ui/Reveal";

/** Header band for inner pages. */
export function PageHero({ eyebrow, title, intro, image }: { eyebrow: string; title: string; intro?: string; image?: string }) {
  return (
    <section className="relative overflow-hidden pb-20 pt-[calc(var(--header-h)+5rem)] md:pb-28">
      {image && (
        <>
          <Image src={image} alt="" fill priority sizes="100vw" className="object-cover opacity-35" />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/70 to-black" />
        </>
      )}
      <div aria-hidden="true" className="blueprint pointer-events-none absolute inset-0 opacity-60" />
      <div className="container-bk relative">
        <Reveal>
          <span className="eyebrow">{eyebrow}</span>
        </Reveal>
        <RevealText as="h1" text={title} immediate className="display-xl mt-6 max-w-5xl text-balance" />
        {intro && (
          <Reveal delay={0.2}>
            <p className="mt-8 max-w-2xl text-lg leading-relaxed text-stone/80 md:text-xl">{intro}</p>
          </Reveal>
        )}
      </div>
    </section>
  );
}
