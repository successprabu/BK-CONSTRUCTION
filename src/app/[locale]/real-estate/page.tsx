import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/layout/PageHero";
import { FilterGrid } from "@/components/projects/FilterGrid";
import { properties } from "@/lib/content";
import { getDictionary, href, isLocale, tr } from "@/lib/i18n";
import { pageMeta } from "@/lib/meta";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale);
  return pageMeta(locale, "/real-estate", t.realEstate.title, t.meta.realEstateDescription);
}

export default async function RealEstatePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const r = t.realEstate;

  return (
    <>
      <PageHero eyebrow={t.nav.realEstate} title={r.title} intro={r.intro} image="/images/placeholders/plot-1.webp" />
      <section className="pb-28">
        <div className="container-bk">
          <FilterGrid
            label={r.title}
            emptyLabel={r.empty}
            filters={[
              { key: "all", label: r.all },
              { key: "residential", label: r.residential },
              { key: "commercial", label: r.commercial },
              { key: "plot", label: r.plot },
            ]}
            items={properties.map((p) => ({
              keys: [p.type],
              card: {
                href: href(locale, `/real-estate/${p.slug}`),
                title: tr(p.title, locale),
                location: tr(p.location, locale),
                image: p.cover,
                tags: [r[p.type]],
                extra: tr(p.price, locale),
                placeholder: p.placeholder,
                placeholderLabel: t.common.placeholder,
              },
            }))}
          />
        </div>
      </section>
    </>
  );
}
