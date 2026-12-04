"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type ViewTransitionDoc = Document & {
  startViewTransition?: (cb: () => Promise<void> | void) => { finished: Promise<void> };
};

/**
 * Smooth page-to-page navigation without a blank frame.
 *
 * Internal link clicks are routed through the browser's View Transitions API: the current page stays
 * on screen and crossfades straight into the new one once it has rendered (header and floating buttons
 * stay in place — see globals.css). Browsers without the API, and visitors who prefer reduced motion,
 * get an instant switch. A thin gold bar shows progress if a page takes a moment to load.
 */
export function PageTransitions() {
  const router = useRouter();
  const pathname = usePathname();
  const [busy, setBusy] = useState(false);
  const resolveRef = useRef<(() => void) | null>(null);
  const pathRef = useRef(pathname);

  // the new route has rendered: let the transition finish
  useEffect(() => {
    pathRef.current = pathname;
    resolveRef.current?.();
    resolveRef.current = null;
    setBusy(false);
  }, [pathname]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.hasAttribute("download") || a.dataset.noTransition !== undefined) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || !/^\/(en|ta)(\/|$)/.test(url.pathname)) return;
      const samePage = url.pathname === location.pathname && url.search === location.search;
      if (samePage) return; // same page or #anchor: let the browser scroll normally

      e.preventDefault();
      e.stopPropagation(); // we navigate ourselves
      const href = url.pathname + url.search + url.hash;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const doc = document as ViewTransitionDoc;
      const pathChanges = url.pathname !== pathRef.current;

      const navigate = () =>
        new Promise<void>((resolve) => {
          const done = () => resolve();
          resolveRef.current = done;
          router.push(href);
          if (!pathChanges) requestAnimationFrame(() => requestAnimationFrame(done));
          setTimeout(done, 1200); // never freeze the old page longer than this; the bar shows progress after
        });

      setBusy(true);
      if (!doc.startViewTransition || reduce) {
        navigate().finally(() => setBusy(false));
        return;
      }
      doc.startViewTransition(navigate).finished.finally(() => setBusy(false));
    };
    // capture phase so this runs before Next's <Link> handler
    window.addEventListener("click", onClick, true);
    return () => window.removeEventListener("click", onClick, true);
  }, [router]);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-x-0 top-0 z-[80] h-[3px] overflow-hidden transition-opacity duration-300 ${busy ? "opacity-100 delay-150" : "opacity-0"}`}
    >
      <span className="nav-progress block h-full w-1/3 bg-brand" />
    </div>
  );
}
