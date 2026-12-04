import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { ContactBlock } from "@/components/enquiry/ContactBlock";
import { EnquiryForm } from "@/components/enquiry/EnquiryForm";
import { Reveal } from "@/components/ui/Reveal";
import { getDictionary, isLocale } from "@/lib/i18n";
import { pageMeta } from "@/lib/meta";
import { mapsEmbedSrc, mapsLink } from "@/lib/site";

const TYPES = ["residential", "commercial", "building-works", "real-estate", "other"];

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale);
  return pageMeta(locale, "/contact", t.contact.title, t.meta.contactDescription);
}

export default async function ContactPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ type?: string; ref?: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { type, ref } = await searchParams;
  const t = getDictionary(locale);

  return (
    <>
      <PageHero eyebrow={t.nav.contact} title={t.contact.title} intro={t.contact.intro} />
      <section className="pb-24">
        <div className="container-bk grid gap-16 lg:grid-cols-[1fr_1.4fr]">
          <Reveal>
            <ContactBlock t={t} locale={locale} />
          </Reveal>
          <Reveal className="glass rounded-sm p-6 md:p-10" delay={0.1}>
            <h2 className="display-md mb-8">{t.contact.formTitle}</h2>
            <EnquiryForm
              t={t.form}
              optionalLabel={t.common.optional}
              locale={locale}
              idPrefix="contact"
              defaultProjectType={type && TYPES.includes(type) ? type : ""}
              reference={ref}
            />
          </Reveal>
        </div>
      </section>
      <section className="border-t hairline">
        <div className="relative h-[440px] w-full overflow-hidden md:h-[520px]">
          <iframe
            title={t.contact.mapTitle}
            src={mapsEmbedSrc}
            className="absolute inset-0 h-full w-full grayscale invert-[.92] contrast-[.9]"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
          <a
            href={mapsLink}
            target="_blank"
            rel="noopener noreferrer"
            className="glass absolute bottom-6 left-6 inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm text-ivory hover:text-gold"
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" /> {t.contact.openMaps}
          </a>
        </div>
      </section>
    </>
  );
}
