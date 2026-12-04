"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import PointButton from "../ui/PointButton";
import { RevealText } from "../ui/Reveal";
import heroImage from "../../../public/images/placeholders/hero.webp";

/**
 * Cinematic photographic hero: dusk architecture photo, dark-left overlay for legibility,
 * gold bar + bold serif headline, and a fade into the white page below.
 * Replace /images/placeholders/hero.webp with a real BK project photo (or an optimised <video>).
 */
export function Hero({
  image,
  tagline,
  subtitle,
  exploreHref,
  exploreLabel,
  consultHref,
  consultLabel,
}: {
  /** uploaded hero (from /admin/media); the placeholder is used when absent */
  image?: { src: string; blur?: string; alt?: string };
  tagline: string;
  subtitle: string;
  exploreHref: string;
  exploreLabel: string;
  consultHref: string;
  consultLabel: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "18%"]);
  const imgScale = useTransform(scrollYProgress, [0, 1], [1.04, reduce ? 1.04 : 1.14]);
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "28%"]);
  const fade = useTransform(scrollYProgress, [0, 0.6], [1, reduce ? 1 : 0]);
  const ease = [0.16, 1, 0.3, 1] as const;

  return (
    <section ref={ref} className="theme-dark relative flex min-h-[100svh] items-center overflow-hidden bg-[#0a62d0]">
      <motion.div className="absolute inset-0" style={{ y: imgY, scale: imgScale }}>
        {image?.blur ? (
          <Image src={image.src} alt={image.alt ?? ""} fill priority placeholder="blur" blurDataURL={image.blur} sizes="100vw" className="object-cover" />
        ) : (
          <Image src={heroImage} alt="" fill priority placeholder="blur" sizes="100vw" className="object-cover" />
        )}
      </motion.div>
      {/* legibility: overall dim + stronger on the left, then fade into the white page */}
      {/* sky-and-ocean blue grade: deep ocean on the left for legible text, open sky towards the top right */}
      <div aria-hidden="true" className="absolute inset-0 bg-[#0a62d0]/30 mix-blend-multiply" />
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-[#0540b0]/85 via-[#0a62d0]/45 to-[#83b7e6]/10" />
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-[#0540b0]/55 to-transparent" />
      <div aria-hidden="true" className="absolute right-0 top-0 h-2/3 w-1/2 bg-[radial-gradient(ellipse_at_top_right,rgb(183_216_250/.35),transparent_70%)]" />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[22vh] bg-gradient-to-b from-transparent via-white/40 to-white" />

      <motion.div style={{ y: contentY, opacity: fade }} className="container-bk relative pb-[14vh] pt-[calc(var(--header-h)+3rem)]">
        <motion.span
          className="gold-bar origin-left"
          initial={reduce ? false : { scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.9, delay: 0.25, ease }}
        />
        <RevealText as="h1" immediate delay={0.03} text={tagline} className="display-xl mt-7 max-w-4xl text-balance text-white" />
        <motion.p
          className="mt-7 max-w-2xl text-lg leading-relaxed text-white/90 md:text-[1.35rem] md:leading-[1.55]"
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.7, ease }}
        >
          {subtitle}
        </motion.p>
        <motion.div
          className="mt-11 flex flex-wrap items-center gap-4"
          initial={reduce ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.95, ease }}
        >
          <PointButton href={consultHref}>{consultLabel}</PointButton>
          <PointButton href={exploreHref} variant="outline-light">
            {exploreLabel}
          </PointButton>
        </motion.div>
      </motion.div>
      {!image?.blur && <span className="badge-placeholder absolute right-5 top-[calc(var(--header-h)+1rem)] md:right-10">Placeholder photo · replace</span>}
    </section>
  );
}
