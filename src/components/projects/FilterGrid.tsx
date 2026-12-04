"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ProjectCard, type CardData } from "./ProjectCard";

export type FilterItem = { card: CardData; keys: string[] };

/** Filter chips + animated grid, shared by Projects and Real Estate. */
export function FilterGrid({
  items,
  filters,
  emptyLabel,
  label,
}: {
  items: FilterItem[];
  filters: { key: string; label: string }[];
  emptyLabel: string;
  label: string;
}) {
  const [active, setActive] = useState(filters[0]?.key ?? "all");
  const reduce = useReducedMotion();
  const shown = active === "all" ? items : items.filter((i) => i.keys.includes(active));

  return (
    <div>
      <div role="group" aria-label={label} className="flex flex-wrap gap-2">
        {filters.map((f) => {
          const on = f.key === active;
          return (
            <button
              key={f.key}
              type="button"
              aria-pressed={on}
              onClick={() => setActive(f.key)}
              className={`relative rounded-full border px-5 py-2.5 text-sm tracking-wide transition-colors ${
                on ? "border-gold text-black" : "border-ivory/20 text-ivory/80 hover:border-gold/60 hover:text-ivory"
              }`}
            >
              {on && (
                <motion.span
                  layoutId={`chip-${label}`}
                  className="absolute inset-0 -z-0 rounded-full bg-gold"
                  transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 32 }}
                />
              )}
              <span className="relative">{f.label}</span>
            </button>
          );
        })}
      </div>

      <motion.ul layout={!reduce} className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {shown.map(({ card }, i) => (
            <motion.li
              key={card.href}
              layout={!reduce}
              initial={reduce ? false : { opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.6, delay: reduce ? 0 : i * 0.05, ease: [0.16, 1, 0.3, 1] }}
            >
              <ProjectCard card={card} />
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
      {shown.length === 0 && <p className="mt-10 text-stone/70">{emptyLabel}</p>}
    </div>
  );
}
