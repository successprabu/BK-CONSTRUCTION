"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";

/** Construction process: a gold line draws down the timeline as you scroll. */
export function Process({ steps }: { steps: { title: string; body: string }[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 55%"] });
  const scaleY = useTransform(scrollYProgress, [0, 1], [reduce ? 1 : 0, 1]);

  return (
    <ol ref={ref} className="relative mt-14 grid gap-0 lg:mt-0">
      <span aria-hidden="true" className="absolute bottom-0 left-[19px] top-0 w-px bg-fg/10 md:left-0" />
      <motion.span aria-hidden="true" style={{ scaleY }} className="absolute bottom-0 left-[19px] top-0 w-px origin-top bg-brand md:left-0" />
      {steps.map((s, i) => (
        <motion.li
          key={s.title}
          className="relative grid grid-cols-[40px_minmax(0,1fr)] gap-6 pb-14 last:pb-0 md:grid-cols-[minmax(0,1fr)] md:pl-14"
          initial={reduce ? false : { opacity: 0, x: 24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "0px 0px -20% 0px" }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className="relative z-10 flex h-10 w-10 items-center justify-center rounded-full border border-brand bg-page font-display text-accent md:absolute md:-left-5 md:top-0">
            {i + 1}
          </span>
          <div>
            <h3 className="display-md">{s.title}</h3>
            <p className="mt-3 max-w-md text-muted/75">{s.body}</p>
          </div>
        </motion.li>
      ))}
    </ol>
  );
}
