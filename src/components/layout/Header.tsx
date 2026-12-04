"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { Menu, Phone, X } from "lucide-react";
import PointButton from "../ui/PointButton";
import { Logo } from "./Logo";

type NavItem = { href: string; label: string };

export function Header({
  locale,
  items,
  switchHref,
  switchLabel,
  ctaHref,
  ctaLabel,
  menuLabel,
  closeLabel,
  phone,
}: {
  locale: string;
  items: NavItem[];
  switchHref: string;
  switchLabel: string;
  ctaHref: string;
  ctaLabel: string;
  menuLabel: string;
  closeLabel: string;
  phone: string;
}) {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 40);
    setHidden(!open && y > 400 && y > prev);
  });

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const isActive = (href: string) => (href === `/${locale}` ? pathname === href : pathname.startsWith(href));

  return (
    <>
      <motion.header
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-500 ${
          scrolled || open ? "glass border-x-0 border-t-0" : "border-b border-transparent bg-transparent"
        }`}
        animate={{ y: hidden && !reduce ? "-100%" : "0%" }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="container-bk flex h-[var(--header-h)] items-center justify-between gap-6">
          <Link href={`/${locale}`} className="relative z-10 min-w-0 shrink" aria-label="BK Construction — home">
            <Logo />
          </Link>

          <nav aria-label="Main" className={`hidden items-center lg:flex ${locale === "ta" ? "gap-5" : "gap-8"}`}>
            {items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={`link-underline whitespace-nowrap tracking-wide transition-colors ${locale === "ta" ? "text-[0.84rem]" : "text-[0.92rem]"} ${
                  isActive(item.href) ? "text-gold" : "text-ivory/80 hover:text-ivory"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <Link
              href={switchHref}
              hrefLang={locale === "en" ? "ta" : "en"}
              className="whitespace-nowrap rounded-full border border-ivory/20 px-3 py-1.5 text-xs text-ivory/85 transition-colors hover:border-gold hover:text-gold sm:px-3.5 sm:text-sm"
            >
              {switchLabel}
            </Link>
            <div className={locale === "ta" ? "hidden min-[1680px]:block" : "hidden xl:block"}>
              <PointButton href={ctaHref}>{ctaLabel}</PointButton>
            </div>
            <button
              type="button"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-ivory/20 text-ivory lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? closeLabel : menuLabel}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="fixed inset-0 z-40 flex flex-col bg-black/95 px-6 pb-10 pt-[calc(var(--header-h)+2rem)] backdrop-blur-xl lg:hidden"
            initial={reduce ? false : { clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={reduce ? { opacity: 0 } : { clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
          >
            <div aria-hidden="true" className="blueprint pointer-events-none absolute inset-0 opacity-40" />
            <nav aria-label="Mobile" className="relative flex flex-col gap-2">
              {items.map((item, i) => (
                <motion.div
                  key={item.href}
                  initial={reduce ? false : { opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 + i * 0.06, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                >
                  <Link
                    href={item.href}
                    className={`block py-2 font-display text-4xl ${isActive(item.href) ? "text-gold" : "text-ivory"}`}
                  >
                    {item.label}
                  </Link>
                </motion.div>
              ))}
            </nav>
            <div className="relative mt-auto flex flex-col gap-4">
              <PointButton href={ctaHref}>{ctaLabel}</PointButton>
              <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className="flex items-center gap-2 text-ivory/80">
                <Phone className="h-4 w-4 text-gold" /> {phone}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
