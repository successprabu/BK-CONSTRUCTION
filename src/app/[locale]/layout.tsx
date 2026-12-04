import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "../globals.css";
import { fontVars } from "../fonts";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppFloat } from "@/components/layout/WhatsAppFloat";
import { IntroLoader } from "@/components/layout/IntroLoader";
import { ChatWidget } from "@/components/chat/ChatWidget";
import { PageTransitions } from "@/components/layout/PageTransitions";
import { company } from "@/lib/content";
import { getDictionary, href, isLocale, locales, otherLocale, tr } from "@/lib/i18n";
import { SITE_URL } from "@/lib/site";

/** Pages re-render at most every minute (and immediately after an admin image upload). */
export const revalidate = 60;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = { themeColor: "#0b2447", colorScheme: "dark" };

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale);
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: t.meta.homeTitle, template: `%s | ${company.shortName}` },
    description: t.meta.homeDescription,
    applicationName: company.name,
    openGraph: {
      type: "website",
      siteName: company.name,
      locale: locale === "ta" ? "ta_IN" : "en_IN",
      images: [{ url: "/images/og-image.jpg", width: 1200, height: 630, alt: company.name }],
    },
    twitter: { card: "summary_large_image" },
    other: { "geo.region": "IN-TN", "geo.placename": company.city },
  };
}

function businessJsonLd(locale: "en" | "ta") {
  return {
    "@context": "https://schema.org",
    "@type": ["GeneralContractor", "RealEstateAgent"],
    name: company.name,
    slogan: tr(company.tagline, locale),
    url: `${SITE_URL}/${locale}`,
    image: `${SITE_URL}/images/og-image.jpg`,
    logo: `${SITE_URL}/brand/logo.png`,
    telephone: company.phones,
    ...(company.email ? { email: company.email } : {}),
    address: { "@type": "PostalAddress", addressLocality: company.city, addressRegion: company.region, addressCountry: company.country },
    geo: { "@type": "GeoCoordinates", latitude: company.geo.lat, longitude: company.geo.lng },
    areaServed: { "@type": "City", name: company.city },
    sameAs: Object.values(company.social).filter(Boolean),
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const items = [
    { href: href(locale, "/"), label: t.nav.home },
    { href: href(locale, "/about"), label: t.nav.about },
    { href: href(locale, "/services"), label: t.nav.services },
    { href: href(locale, "/projects"), label: t.nav.projects },
    { href: href(locale, "/real-estate"), label: t.nav.realEstate },
    { href: href(locale, "/contact"), label: t.nav.contact },
  ];

  return (
    <html lang={locale} className={fontVars}>
      <body>
        <a href="#main" className="sr-only z-[60] rounded bg-brand px-4 py-2 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
          {t.nav.skip}
        </a>
        <IntroLoader />
        <PageTransitions />
        <Header
          locale={locale}
          items={items}
          switchHref={href(otherLocale(locale), "/")}
          switchLabel={t.nav.switchLanguage}
          ctaHref={href(locale, "/contact")}
          ctaLabel={t.hero.consult}
          menuLabel={t.nav.menu}
          closeLabel={t.nav.close}
          phone={company.phones[0]}
        />
        <main id="main">{children}</main>
        <Footer locale={locale} t={t} />
        <WhatsAppFloat label={t.common.whatsappLabel} message={`${tr(company.cta, locale)} — ${company.name}`} />
        <ChatWidget locale={locale} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(businessJsonLd(locale)).replace(/</g, "\\u003c") }}
        />
      </body>
    </html>
  );
}
