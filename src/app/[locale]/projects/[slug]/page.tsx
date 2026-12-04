import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Gallery } from "@/components/projects/Gallery";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { PlaceholderBadge } from "@/components/ui/PlaceholderBadge";
import { Reveal, RevealText } from "@/components/ui/Reveal";
import PointButton from "@/components/ui/PointButton";
import { getProject, getProjects } from "@/lib/catalog";
import { getDictionary, href, isLocale, locales, tr } from "@/lib/i18n";
import { pageMeta } from "@/lib/meta";
import { coverMap, siteImages } from "@/lib/media/resolve";

type Params = Promise<{ locale: string; slug: string }>;

export async function generateStaticParams() {
  const projects = await getProjects();
  return locales.flatMap((locale) => projects.map((p) => ({ locale, slug: p.slug })));
}
// Unknown slugs fall through to notFound() below. (dynamicParams=false breaks on-demand revalidation after image uploads.)

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await params;
  const project = await getProject(slug);
  if (!isLocale(locale) || !project) return {};
  const [cover] = await siteImages(`project.${slug}`, project.gallery);
  return pageMeta(locale, `/projects/${slug}`, tr(project.title, locale), tr(project.summary, locale), cover?.src ?? project.cover);
}

export default async function ProjectPage({ params }: { params: Params }) {
  const { locale, slug } = await params;
  const project = await getProject(slug);
  if (!isLocale(locale) || !project) notFound();
  const t = getDictionary(locale);
  const p = t.projects;
  const title = tr(project.title, locale);
  const related = (await getProjects()).filter((x) => x.slug !== slug && x.type === project.type).slice(0, 2);
  const [gallery, relatedCovers] = await Promise.all([
    siteImages(`project.${slug}`, project.gallery),
    coverMap("project", Object.fromEntries(related.map((r) => [r.slug, r.cover]))),
  ]);

  const facts = [
    { label: p.location, value: tr(project.location, locale) },
    { label: p.type, value: p[project.type] },
    { label: p.purpose, value: project.purpose === "sale" ? p.purposeSale : p.purposeClient },
    { label: p.status, value: p[project.status] },
    ...project.facts.map((f) => ({ label: tr(f.label, locale), value: tr(f.value, locale) })),
  ];

  return (
    <article className="pb-28 pt-[calc(var(--header-h)+3rem)]">
      <div className="container-bk">
        <Link href={href(locale, "/projects")} className="inline-flex items-center gap-2 text-sm text-fg/70 hover:text-accent">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {t.common.back}
        </Link>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <span className="eyebrow">
            {p[project.type]} · {p[project.purpose]}
          </span>
          {project.placeholder && <PlaceholderBadge label={t.common.placeholder} />}
        </div>
        <RevealText as="h1" immediate text={title} className="display-xl mt-5 max-w-5xl text-balance" />

        <div className="mt-12">
          <Gallery images={gallery.map((g) => g.src)} alts={gallery.map((g) => g.alt)} alt={title} labels={{ open: p.openGallery, close: p.closeGallery, prev: p.prev, next: p.next }} />
        </div>

        <div className="mt-16 grid gap-14 lg:grid-cols-[1.5fr_1fr]">
          <Reveal>
            <p className="text-xl leading-relaxed text-muted/85">{tr(project.summary, locale)}</p>
            <p className="mt-6 text-lg leading-relaxed text-muted/70">{tr(project.description, locale)}</p>
          </Reveal>
          <Reveal delay={0.1} className="glass self-start rounded-sm p-8">
            <dl className="divide-y divide-fg/10">
              {facts.map((f) => (
                <div key={f.label} className="flex justify-between gap-6 py-4 first:pt-0">
                  <dt className="text-sm uppercase tracking-[0.18em] text-muted/60">{f.label}</dt>
                  <dd className="text-right text-fg">{f.value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-8">
              <PointButton
                href={href(locale, `/contact?type=${project.type}&intent=${project.purpose === "sale" ? "buy" : "build"}&ref=project:${project.slug}`)}
              >
                {project.purpose === "sale" ? p.enquireSale : p.enquire}
              </PointButton>
            </div>
          </Reveal>
        </div>

        {related.length > 0 && (
          <div className="mt-28">
            <span className="eyebrow">{t.home.featuredEyebrow}</span>
            <div className="mt-8 grid gap-6 md:grid-cols-2">
              {related.map((r) => (
                <ProjectCard
                  key={r.slug}
                  aspect="aspect-[16/10]"
                  sizes="(min-width: 768px) 50vw, 100vw"
                  card={{
                    href: href(locale, `/projects/${r.slug}`),
                    title: tr(r.title, locale),
                    location: tr(r.location, locale),
                    image: relatedCovers[r.slug].src,
                    blur: relatedCovers[r.slug].blur,
                    tags: [p[r.type], p[r.purpose]],
                    placeholder: r.placeholder,
                    placeholderLabel: t.common.placeholder,
                  }}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
