import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/layout/PageHero";
import { FilterGrid } from "@/components/projects/FilterGrid";
import { projects } from "@/lib/content";
import { getDictionary, href, isLocale, tr } from "@/lib/i18n";
import { pageMeta } from "@/lib/meta";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale);
  return pageMeta(locale, "/projects", t.projects.title, t.meta.projectsDescription);
}

export default async function ProjectsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const p = t.projects;

  return (
    <>
      <PageHero eyebrow={t.home.featuredEyebrow} title={p.title} intro={p.intro} />
      <section className="pb-28">
        <div className="container-bk">
          <FilterGrid
            label={p.category}
            emptyLabel={p.empty}
            filters={[
              { key: "all", label: p.all },
              { key: "residential", label: p.residential },
              { key: "commercial", label: p.commercial },
              { key: "completed", label: p.completed },
              { key: "ongoing", label: p.ongoing },
            ]}
            items={projects.map((pr) => ({
              keys: [pr.category, pr.status],
              card: {
                href: href(locale, `/projects/${pr.slug}`),
                title: tr(pr.title, locale),
                location: tr(pr.location, locale),
                image: pr.cover,
                tags: [p[pr.category], p[pr.status]],
                placeholder: pr.placeholder,
                placeholderLabel: t.common.placeholder,
              },
            }))}
          />
        </div>
      </section>
    </>
  );
}
