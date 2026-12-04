"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import Image from "next/image";
import mark from "../../../public/brand/mark-on-dark.png";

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
          className="theme-dark fixed inset-0 z-[100] flex items-center justify-center bg-[#0f1216]"
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
        >
          <div className="flex flex-col items-center gap-6">
            <motion.div
              initial={{ clipPath: "inset(100% 0 0 0)" }}
              animate={{ clipPath: "inset(0% 0 0 0)" }}
              transition={{ duration: 1.1, ease: [0.76, 0, 0.24, 1] }}
            >
              <Image src={mark} alt="" priority className="h-28 w-auto" />
            </motion.div>
            <motion.span
              className="gold-bar"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 0.6, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
