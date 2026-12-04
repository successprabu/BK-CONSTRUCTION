"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

/** Brief branded loader on the first page view of a session. */
export function IntroLoader() {
  const reduce = useReducedMotion();
  const [show, setShow] = useState(true);

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem("bk-intro") === "1";
      sessionStorage.setItem("bk-intro", "1");
    } catch {
      /* storage unavailable */
    }
    if (seen || reduce) {
      setShow(false);
      return;
    }
    const t = setTimeout(() => setShow(false), 1500);
    return () => clearTimeout(t);
  }, [reduce]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          aria-hidden="true"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black"
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
        >
          <svg viewBox="0 0 120 120" className="h-24 w-24">
            <motion.rect
              x="4" y="4" width="112" height="112" fill="none" stroke="var(--color-gold)" strokeWidth="1.5"
              initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.1, ease: "easeInOut" }}
            />
            <motion.text
              x="60" y="76" textAnchor="middle" fontSize="44" fontFamily="var(--font-display)" fill="var(--color-gold)"
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45, duration: 0.6 }}
            >
              BK
            </motion.text>
          </svg>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
