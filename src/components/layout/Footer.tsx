import Link from "next/link";
import { MapPin, Phone } from "lucide-react";
import { company } from "@/lib/content";
import { href, tr, type Dictionary, type Locale } from "@/lib/i18n";
import { telHref, whatsappHref } from "@/lib/site";
import { Logo } from "./Logo";
import PointButton from "../ui/PointButton";
import { InstagramIcon } from "../ui/InstagramIcon";
import { WhatsAppIcon } from "../ui/WhatsAppIcon";

export function Footer({ locale, t }: { locale: Locale; t: Dictionary }) {
  const links: [string, string][] = [
    ["/", t.nav.home],
    ["/about", t.nav.about],
    ["/services", t.nav.services],
    ["/projects", t.nav.projects],
    ["/real-estate", t.nav.realEstate],
    ["/contact", t.nav.contact],
  ];
  const social = Object.entries(company.social).filter(([, url]) => url);
  return (
    <footer className="theme-dark relative overflow-hidden bg-[#0b2447]">
      <div aria-hidden="true" className="blueprint pointer-events-none absolute inset-0 opacity-50" />
      <div className="container-bk relative py-20">
        <div className="flex flex-col items-start justify-between gap-10 border-b hairline pb-14 md:flex-row md:items-end">
          <p className="display-lg max-w-2xl text-balance">{tr(company.tagline, locale)}</p>
          <PointButton href={href(locale, "/contact")} variant="outline" size="lg">
            {t.hero.consult}
          </PointButton>
        </div>

        <div className="grid gap-12 pt-14 md:grid-cols-[1.4fr_1fr_1.2fr]">
          <div>
            <Logo tone="dark" className="h-14 w-auto" />
            <p className="mt-6 max-w-sm text-muted/70">{t.common.footerAbout}</p>
          </div>
          <nav aria-label="Footer">
            <h2 className="text-xs uppercase tracking-[0.28em] text-accent">{t.common.quickLinks}</h2>
            <ul className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-1">
              {links.map(([path, label]) => (
                <li key={path}>
                  <Link href={href(locale, path)} className="link-underline text-fg/80 hover:text-fg">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <h2 className="text-xs uppercase tracking-[0.28em] text-accent">{t.common.reachUs}</h2>
            <ul className="mt-5 space-y-3 text-fg/80">
              {company.phones.map((p) => (
                <li key={p}>
                  <a href={telHref(p)} className="flex items-center gap-3 hover:text-accent">
                    <Phone className="h-4 w-4 text-accent" aria-hidden="true" /> {p}
                  </a>
                </li>
              ))}
              <li>
                <a href={whatsappHref()} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 hover:text-accent">
                  <WhatsAppIcon className="h-4 w-4 text-accent" /> WhatsApp
                </a>
              </li>
              <li className="flex items-center gap-3">
                <MapPin className="h-4 w-4 text-accent" aria-hidden="true" /> {tr(company.address, locale)}
              </li>
            </ul>
            {social.length > 0 && (
              <div className="mt-6">
                <h2 className="text-xs uppercase tracking-[0.28em] text-accent">{t.common.followUs}</h2>
                <ul className="mt-3 flex gap-4">
                  {social.map(([name, url]) => (
                    <li key={name}>
                      <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 capitalize text-fg/80 hover:text-accent">
                        {name === "instagram" && <InstagramIcon className="h-4 w-4 text-accent" />}
                        {name === "instagram" ? "Instagram" : name}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-3 border-t hairline pt-8 text-sm text-subtle md:flex-row md:items-center md:justify-between">
          <p>
            © {new Date().getFullYear()} {company.name}. {t.common.rights}
          </p>
          <p>
            {t.common.softwareBy} <a href="https://mysuccessai.in/" target="_blank" rel="noopener" className="link-underline font-bold text-fg hover:text-accent">
              My Success Technologies
            </a>
            <span aria-hidden="true"> · </span>
            <a href="tel:+918050386769" className="link-underline text-accent hover:text-fg">
              +91 80503 86769
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
