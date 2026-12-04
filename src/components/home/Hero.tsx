"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import PointButton from "../ui/PointButton";
import { RevealText } from "../ui/Reveal";

export function Hero({
  name,
  eyebrow,
  tagline,
  exploreHref,
  exploreLabel,
  consultHref,
  consultLabel,
  scrollLabel,
  placeholderLabel,
}: {
  name: string;
  eyebrow: string;
  tagline: string;
  exploreHref: string;
  exploreLabel: string;
  consultHref: string;
  consultLabel: string;
  scrollLabel: string;
  placeholderLabel: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "22%"]);
  const imgScale = useTransform(scrollYProgress, [0, 1], [1.08, reduce ? 1.08 : 1.18]);
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "35%"]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, reduce ? 1 : 0]);

  return (
    <section ref={ref} className="relative flex min-h-[100svh] items-end overflow-hidden">
      {/* Replace /images/placeholders/hero.webp with a real photo, or swap in an optimised <video autoPlay muted loop playsInline> */}
      <motion.div className="absolute inset-0" style={{ y: imgY, scale: imgScale }}>
        <Image src="/images/placeholders/hero.webp" alt="" fill priority sizes="100vw" className="object-cover" />
      </motion.div>
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-black/30" />
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-black/70 via-transparent to-transparent" />

      {/* blueprint lines drawing in */}
      <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" preserveAspectRatio="none" viewBox="0 0 100 100">
        {[18, 50, 82].map((x, i) => (
          <motion.line
            key={x}
            x1={x} y1="0" x2={x} y2="100"
            stroke="var(--color-gold)" strokeOpacity="0.16" strokeWidth="0.08" vectorEffect="non-scaling-stroke"
            initial={reduce ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 2.2, delay: 0.3 + i * 0.2, ease: [0.16, 1, 0.3, 1] }}
          />
        ))}
        <motion.line
          x1="0" y1="72" x2="100" y2="72"
          stroke="var(--color-gold)" strokeOpacity="0.16" strokeWidth="0.08" vectorEffect="non-scaling-stroke"
          initial={reduce ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 2.4, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>

      <motion.div style={{ y: contentY, opacity: fade }} className="container-bk relative pb-[12vh] pt-[calc(var(--header-h)+4rem)]">
        <motion.p
          className="eyebrow"
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          {eyebrow}
        </motion.p>
        <motion.p
          className="mt-6 font-display text-2xl italic text-gold-light md:text-3xl"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.35 }}
        >
          {name}
        </motion.p>
        <RevealText as="h1" immediate delay={0.04} text={tagline} className="display-xl mt-4 max-w-5xl text-balance" />
        <motion.div
          className="mt-12 flex flex-wrap items-center gap-4"
          initial={reduce ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.9, ease: [0.16, 1, 0.3, 1] }}
        >
          <PointButton href={consultHref}>{consultLabel}</PointButton>
          <PointButton href={exploreHref} variant="outline-light">
            {exploreLabel}
          </PointButton>
        </motion.div>
      </motion.div>

      <span className="badge-placeholder absolute bottom-6 left-1/2 hidden -translate-x-1/2 md:inline-flex">{placeholderLabel}</span>

      <div aria-hidden="true" className="absolute bottom-32 right-10 hidden flex-col items-center gap-3 text-[0.65rem] uppercase tracking-[0.3em] text-ivory/60 md:flex">
        <span className="[writing-mode:vertical-rl]">{scrollLabel}</span>
        <span className="relative h-16 w-px overflow-hidden bg-ivory/20">
          <motion.span
            className="absolute inset-x-0 top-0 h-1/2 bg-gold"
            animate={reduce ? undefined : { y: ["-100%", "200%"] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          />
        </span>
      </div>
    </section>
  );
}
