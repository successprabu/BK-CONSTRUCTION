import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/layout/PageHero";
import { FilterGrid } from "@/components/projects/FilterGrid";
import { getProjects } from "@/lib/catalog";
import { getDictionary, href, isLocale, tr } from "@/lib/i18n";
import { pageMeta } from "@/lib/meta";
import { coverMap, siteImage } from "@/lib/media/resolve";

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
  const projects = await getProjects();
  const covers = await coverMap("project", Object.fromEntries(projects.map((x) => [x.slug, x.cover])));

  return (
    <>
      <PageHero image={await bannerOf("projects")} eyebrow={t.home.featuredEyebrow} title={p.title} intro={p.intro} />
      <section className="pb-28">
        <div className="container-bk">
          <FilterGrid
            emptyLabel={p.empty}
            groups={[
              {
                label: p.filterType,
                allLabel: p.all,
                filters: (["apartment", "house", "villa", "commercial"] as const).map((k) => ({ key: k, label: p[k] })),
              },
              { label: p.filterPurpose, allLabel: p.all, filters: [{ key: "client", label: p.client }, { key: "sale", label: p.sale }] },
              { label: p.status, allLabel: p.all, filters: [{ key: "completed", label: p.completed }, { key: "ongoing", label: p.ongoing }] },
            ]}
            items={projects.map((pr) => ({
              keys: [pr.type, pr.purpose, pr.status],
              card: {
                href: href(locale, `/projects/${pr.slug}`),
                title: tr(pr.title, locale),
                location: tr(pr.location, locale),
                image: covers[pr.slug].src,
                blur: covers[pr.slug].blur,
                tags: [p[pr.type], p[pr.purpose], p[pr.status]],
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

async function bannerOf(key: string) {
  const img = await siteImage(`banner.${key}`);
  return img?.blur ? img : undefined;
}
