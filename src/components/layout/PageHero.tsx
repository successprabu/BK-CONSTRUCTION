import Image from "next/image";
import heroImage from "../../../public/images/placeholders/hero.webp";
import { Reveal, RevealText } from "../ui/Reveal";

/** Dark photographic banner for inner pages, fading into the white page. */
export function PageHero({
  eyebrow,
  title,
  intro,
  image,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
  /** uploaded banner (from /admin/media); the placeholder is used when absent */
  image?: { src: string; blur?: string };
}) {
  return (
    <section className="theme-dark relative overflow-hidden bg-[#12305a] pb-28 pt-[calc(var(--header-h)+4.5rem)] md:pb-36">
      {image?.blur ? (
        <Image src={image.src} alt="" fill priority placeholder="blur" blurDataURL={image.blur} sizes="100vw" className="object-cover" />
      ) : (
        <Image src={heroImage} alt="" fill priority placeholder="blur" sizes="100vw" className="object-cover" />
      )}
      <div aria-hidden="true" className="absolute inset-0 bg-[#0a1f3d]/55" />
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-[#0a1f3d]/70 to-transparent" />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-white" />
      <div className="container-bk relative">
        <Reveal>
          <span className="eyebrow">{eyebrow}</span>
        </Reveal>
        <RevealText as="h1" text={title} immediate className="display-xl mt-6 max-w-4xl text-balance text-white" />
        {intro && (
          <Reveal delay={0.2}>
            <p className="mt-7 max-w-2xl text-lg leading-relaxed text-white/90 md:text-xl">{intro}</p>
          </Reveal>
        )}
      </div>
    </section>
  );
}
