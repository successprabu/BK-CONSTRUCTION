import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/layout/PageHero";
import { FilterGrid } from "@/components/projects/FilterGrid";
import { getProperties } from "@/lib/catalog";
import { getDictionary, href, isLocale, tr } from "@/lib/i18n";
import { pageMeta } from "@/lib/meta";
import { coverMap, siteImage } from "@/lib/media/resolve";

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
  const properties = await getProperties();
  const covers = await coverMap("property", Object.fromEntries(properties.map((x) => [x.slug, x.cover])));

  return (
    <>
      <PageHero image={await bannerOf("real-estate")} eyebrow={t.nav.realEstate} title={r.title} intro={r.intro} />
      <section className="pb-28">
        <div className="container-bk">
          <FilterGrid
            emptyLabel={r.empty}
            groups={[
              {
                label: r.title,
                allLabel: r.all,
                filters: (["apartment", "house", "villa", "plot", "commercial"] as const).map((k) => ({ key: k, label: r[k] })),
              },
            ]}
            items={properties.map((p) => ({
              keys: [p.type],
              card: {
                href: href(locale, `/real-estate/${p.slug}`),
                title: tr(p.title, locale),
                location: tr(p.location, locale),
                image: covers[p.slug].src,
                blur: covers[p.slug].blur,
                tags: p.builtByBK ? [r[p.type], r.builtByBK] : [r[p.type]],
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

async function bannerOf(key: string) {
  const img = await siteImage(`banner.${key}`);
  return img?.blur ? img : undefined;
}
