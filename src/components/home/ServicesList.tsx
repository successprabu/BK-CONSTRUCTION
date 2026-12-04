import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Service } from "@/lib/content";
import { href, tr, type Locale } from "@/lib/i18n";
import { Reveal } from "../ui/Reveal";
import { ServiceIcon } from "../ui/ServiceIcon";

/** Editorial list: numbered rows; the service image slides in on hover (desktop). */
export function ServicesList({ services, locale, images = {} }: { services: Service[]; locale: Locale; images?: Record<string, string> }) {
  return (
    <ul className="border-t hairline">
      {services.map((s, i) => (
        <li key={s.slug}>
          <Reveal delay={i * 0.06}>
            <Link
              href={href(locale, `/services#${s.slug}`)}
              className="group relative grid grid-cols-[auto_1fr_auto] items-center gap-6 overflow-hidden border-b hairline py-8 md:grid-cols-[5rem_1.1fr_1.4fr_auto] md:gap-10 md:py-10"
            >
              <span className="font-display text-xl text-accent/80">{String(i + 1).padStart(2, "0")}</span>
              <span className="flex items-center gap-4">
                <ServiceIcon name={s.icon} className="hidden h-7 w-7 text-accent md:block" />
                <span className="display-md transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-3 motion-reduce:transform-none">
                  {tr(s.title, locale)}
                </span>
              </span>
              <span className="relative hidden md:block">
                <span className="block text-muted/70 transition-opacity duration-300 xl:group-hover:opacity-0">{tr(s.summary, locale)}</span>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-0 top-1/2 hidden h-36 w-56 -translate-y-1/2 rotate-2 scale-90 overflow-hidden rounded-sm opacity-0 shadow-2xl transition-all duration-500 ease-[var(--ease-out-expo)] group-hover:rotate-0 group-hover:scale-100 group-hover:opacity-100 xl:block"
                >
                  <Image src={images[s.slug] ?? s.image} alt="" fill sizes="224px" className="object-cover" />
                </span>
              </span>
              <span className="flex h-12 w-12 items-center justify-center rounded-full border border-fg/20 transition-colors duration-300 group-hover:border-brand group-hover:bg-brand group-hover:text-white">
                <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
              </span>
            </Link>
          </Reveal>
        </li>
      ))}
    </ul>
  );
}
