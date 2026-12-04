"use client";

import { useEffect, useRef, useState } from "react";
import { animate, useInView, useReducedMotion } from "motion/react";

/** Counts up to verified figures from content/company.json › stats. Hidden when there are none. */
export function Stats({ stats }: { stats: { value: number; suffix?: string; label: string }[] }) {
  if (!stats.length) return null;
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-sm border hairline bg-ivory/10 md:grid-cols-4">
      {stats.map((s) => (
        <div key={s.label} className="bg-black p-8">
          <dt className="text-sm uppercase tracking-[0.2em] text-stone/70">{s.label}</dt>
          <dd className="display-lg mt-3 text-gold">
            <Counter to={s.value} />
            {s.suffix}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function Counter({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [value, setValue] = useState(reduce ? to : 0);
  useEffect(() => {
    if (!inView || reduce) return;
    const c = animate(0, to, { duration: 1.8, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => setValue(Math.round(v)) });
    return () => c.stop();
  }, [inView, reduce, to]);
  return <span ref={ref}>{value.toLocaleString("en-IN")}</span>;
}
