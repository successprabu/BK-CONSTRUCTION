import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Gallery } from "@/components/projects/Gallery";
import { EnquiryForm } from "@/components/enquiry/EnquiryForm";
import { PlaceholderBadge } from "@/components/ui/PlaceholderBadge";
import { Reveal, RevealText } from "@/components/ui/Reveal";
import { getProperties, getProperty } from "@/lib/catalog";
import { getDictionary, href, isLocale, locales, tr } from "@/lib/i18n";
import { pageMeta } from "@/lib/meta";
import { siteImages } from "@/lib/media/resolve";

type Params = Promise<{ locale: string; slug: string }>;

export async function generateStaticParams() {
  const properties = await getProperties();
  return locales.flatMap((locale) => properties.map((p) => ({ locale, slug: p.slug })));
}
// Unknown slugs fall through to notFound() below. (dynamicParams=false breaks on-demand revalidation after image uploads.)

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await params;
  const property = await getProperty(slug);
  if (!isLocale(locale) || !property) return {};
  const [cover] = await siteImages(`property.${slug}`, property.gallery);
  return pageMeta(locale, `/real-estate/${slug}`, tr(property.title, locale), tr(property.summary, locale), cover?.src ?? property.cover);
}

export default async function PropertyPage({ params }: { params: Params }) {
  const { locale, slug } = await params;
  const property = await getProperty(slug);
  if (!isLocale(locale) || !property) notFound();
  const t = getDictionary(locale);
  const r = t.realEstate;
  const p = t.projects;
  const title = tr(property.title, locale);
  const gallery = await siteImages(`property.${slug}`, property.gallery);

  const facts = [
    { label: p.location, value: tr(property.location, locale) },
    { label: p.type, value: r[property.type] },
    { label: r.price, value: tr(property.price, locale) },
    ...property.facts.map((f) => ({ label: tr(f.label, locale), value: tr(f.value, locale) })),
  ];

  return (
    <article className="pb-28 pt-[calc(var(--header-h)+3rem)]">
      <div className="container-bk">
        <Link href={href(locale, "/real-estate")} className="inline-flex items-center gap-2 text-sm text-fg/70 hover:text-accent">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {t.common.back}
        </Link>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <span className="eyebrow">
            {r[property.type]}
            {property.builtByBK ? ` · ${r.builtByBK}` : ""}
          </span>
          {property.placeholder && <PlaceholderBadge label={t.common.placeholder} />}
        </div>
        <RevealText as="h1" immediate text={title} className="display-xl mt-5 max-w-5xl text-balance" />
        <div className="mt-12">
          <Gallery images={gallery.map((g) => g.src)} alts={gallery.map((g) => g.alt)} alt={title} labels={{ open: p.openGallery, close: p.closeGallery, prev: p.prev, next: p.next }} />
        </div>
        <div className="mt-16 grid gap-14 lg:grid-cols-[1fr_1.3fr]">
          <Reveal>
            <p className="text-xl leading-relaxed text-muted/85">{tr(property.summary, locale)}</p>
            <dl className="mt-10 divide-y divide-fg/10 border-y hairline">
              {facts.map((f) => (
                <div key={f.label} className="flex justify-between gap-6 py-4">
                  <dt className="text-sm uppercase tracking-[0.18em] text-muted/60">{f.label}</dt>
                  <dd className="text-right text-fg">{f.value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
          <Reveal delay={0.1} className="glass rounded-sm p-6 md:p-10">
            <h2 className="display-md mb-8">{r.enquire}</h2>
            <EnquiryForm
              t={t.form}
              optionalLabel={t.common.optional}
              locale={locale}
              idPrefix="property"
              defaultProjectType={property.type}
              defaultIntent={property.builtByBK ? "buy" : "other"}
              reference={`property:${property.slug}`}
            />
          </Reveal>
        </div>
      </div>
    </article>
  );
}
