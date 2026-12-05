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
    <section className="theme-dark relative overflow-hidden bg-[#0a62d0] pb-28 pt-[calc(var(--header-h)+4.5rem)] md:pb-36">
      {image?.blur ? (
        <Image src={image.src} alt="" fill priority placeholder="blur" blurDataURL={image.blur} sizes="100vw" className="object-cover" />
      ) : (
        <Image src={heroImage} alt="" fill priority placeholder="blur" sizes="100vw" className="object-cover" />
      )}
      <div aria-hidden="true" className="absolute inset-0 bg-[#0a62d0]/45 mix-blend-multiply" />
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-[#0540b0]/85 via-[#0a62d0]/50 to-[#83b7e6]/15" />
      <div aria-hidden="true" className="absolute right-0 top-0 h-full w-1/2 bg-[radial-gradient(ellipse_at_top_right,rgb(183_216_250/.3),transparent_70%)]" />
      {/* long eased fade into the page, so the banner melts into the content instead of ending in a white band */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-40 bg-[linear-gradient(to_bottom,rgb(255_255_255/0)_0%,rgb(255_255_255/.12)_30%,rgb(255_255_255/.45)_58%,rgb(255_255_255/.82)_82%,#fff_100%)] md:h-56"
      />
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
