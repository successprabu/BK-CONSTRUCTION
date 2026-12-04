"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ProjectCard, type CardData } from "./ProjectCard";

export type FilterItem = { card: CardData; keys: string[] };
export type FilterGroup = { label: string; allLabel: string; filters: { key: string; label: string }[] };

/** Chip filters (one or more groups, combined with AND) + animated grid. Shared by Projects and Real Estate. */
export function FilterGrid({ items, groups, emptyLabel }: { items: FilterItem[]; groups: FilterGroup[]; emptyLabel: string }) {
  const [active, setActive] = useState<string[]>(() => groups.map(() => "all"));
  const reduce = useReducedMotion();
  const shown = items.filter((i) => active.every((k) => k === "all" || i.keys.includes(k)));

  return (
    <div>
      <div className="space-y-5">
        {groups.map((g, gi) => (
          <div key={g.label} role="group" aria-label={g.label} className="flex flex-col gap-2 md:flex-row md:items-center md:gap-4">
            {groups.length > 1 && <span className="w-44 shrink-0 text-xs font-bold uppercase tracking-[0.14em] text-subtle">{g.label}</span>}
            <div className="flex flex-wrap gap-2">
              {[{ key: "all", label: g.allLabel }, ...g.filters].map((f) => {
                const on = f.key === active[gi];
                return (
                  <button
                    key={f.key}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setActive((prev) => prev.map((v, i) => (i === gi ? f.key : v)))}
                    className={`relative rounded-full border px-4 py-2 text-sm transition-colors ${
                      on ? "border-brand text-white" : "border-fg/20 text-fg/80 hover:border-brand/60 hover:text-fg"
                    }`}
                  >
                    {on && (
                      <motion.span
                        layoutId={`chip-${g.label}`}
                        className="absolute inset-0 rounded-full bg-brand"
                        transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 32 }}
                      />
                    )}
                    <span className="relative">{f.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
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
      {shown.length === 0 && <p className="mt-10 text-muted">{emptyLabel}</p>}
    </div>
  );
}
