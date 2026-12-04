import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Hero } from "@/components/home/Hero";
import { ServicesList } from "@/components/home/ServicesList";
import { Process } from "@/components/home/Process";
import { Stats } from "@/components/home/Stats";
import { BuildOrBuy } from "@/components/home/BuildOrBuy";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { EnquiryForm } from "@/components/enquiry/EnquiryForm";
import { ContactBlock } from "@/components/enquiry/ContactBlock";
import PointButton from "@/components/ui/PointButton";
import { Reveal, RevealText, ImageReveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { company, services, testimonials } from "@/lib/content";
import { featuredProjects } from "@/lib/catalog";
import { getDictionary, href, isLocale, tr } from "@/lib/i18n";
import Image from "next/image";
import { coverMap, siteImage } from "@/lib/media/resolve";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale);
  return {
    title: { absolute: t.meta.homeTitle },
    description: t.meta.homeDescription,
    alternates: { canonical: `/${locale}`, languages: { en: "/en", ta: "/ta", "x-default": "/en" } },
  };
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const featured = await featuredProjects();
  const [hero, intro, build, buy, covers, serviceImgs] = await Promise.all([
    siteImage("home.hero"),
    siteImage("home.intro"),
    siteImage("home.build"),
    siteImage("home.buy"),
    coverMap("project", Object.fromEntries(featured.map((p) => [p.slug, p.cover]))),
    Promise.all(services.map(async (s) => [s.slug, (await siteImage(`service.${s.slug}`, s.image))?.src ?? s.image] as const)),
  ]);

  return (
    <>
      <Hero
        image={hero?.blur ? hero : undefined}
        tagline={tr(company.tagline, locale)}
        subtitle={t.hero.subtitle}
        exploreHref={href(locale, "/projects")}
        exploreLabel={t.hero.explore}
        consultHref={href(locale, "/contact")}
        consultLabel={t.hero.consult}
      />

      {/* Introduction */}
      <section className="relative py-28 md:py-40">
        <div aria-hidden="true" className="blueprint pointer-events-none absolute inset-y-0 right-0 w-1/2 opacity-60 [mask-image:linear-gradient(to_left,black,transparent)]" />
        <div className="container-bk relative grid items-center gap-16 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <Reveal>
              <span className="eyebrow">{t.home.introEyebrow}</span>
            </Reveal>
            <RevealText text={t.home.introTitle} className="display-lg mt-6 text-balance" />
            <Reveal delay={0.15}>
              <p className="mt-8 max-w-xl text-lg leading-relaxed text-muted/80">{t.home.introBody}</p>
            </Reveal>
            <Reveal delay={0.25} className="mt-10">
              <PointButton href={href(locale, "/about")} variant="outline">
                {t.nav.about}
              </PointButton>
            </Reveal>
          </div>
          <div className="relative">
            <ImageReveal className="aspect-[4/5] rounded-sm">
              <Image
                src={intro?.src ?? "/images/placeholders/residential-2.webp"}
                alt={intro?.alt ?? ""}
                fill
                sizes="(min-width: 1024px) 45vw, 100vw"
                {...(intro?.blur ? { placeholder: "blur" as const, blurDataURL: intro.blur } : {})}
                className="object-cover"
              />
            </ImageReveal>
            <div aria-hidden="true" className="absolute -bottom-6 -left-6 hidden h-40 w-40 border border-brand/50 md:block" />
          </div>
        </div>
      </section>

      <BuildOrBuy t={t} locale={locale} buildImage={build ?? { src: "/images/placeholders/residential-1.webp" }} buyImage={buy ?? { src: "/images/placeholders/commercial-2.webp" }} />

      {company.stats.length > 0 && (
        <section className="pb-28">
          <div className="container-bk">
            <Reveal>
              <span className="eyebrow">{t.home.statsEyebrow}</span>
            </Reveal>
            <div className="mt-8">
              <Stats stats={company.stats.map((s) => ({ value: s.value, suffix: s.suffix, label: tr(s.label, locale) }))} />
            </div>
          </div>
        </section>
      )}

      {/* Services */}
      <section className="py-28 md:py-36">
        <div className="container-bk">
          <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
            <SectionHeading eyebrow={t.home.servicesEyebrow} title={t.home.servicesTitle} />
            <PointButton href={href(locale, "/services")} variant="outline">
              {t.home.allServices}
            </PointButton>
          </div>
          <div className="mt-16">
            <ServicesList services={services} locale={locale} images={Object.fromEntries(serviceImgs)} />
          </div>
        </div>
      </section>

      {/* Featured projects */}
      <section className="bg-alt py-28 md:py-36">
        <div className="container-bk">
          <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
            <SectionHeading eyebrow={t.home.featuredEyebrow} title={t.home.featuredTitle} />
            <PointButton href={href(locale, "/projects")} variant="outline">
              {t.home.allProjects}
            </PointButton>
          </div>
          <div className="mt-16 grid gap-6 lg:grid-cols-12">
            {featured.map((p, i) => (
              <Reveal
                key={p.slug}
                delay={i * 0.1}
                className={i === 0 ? "lg:col-span-7 lg:row-span-2" : "lg:col-span-5"}
              >
                <ProjectCard
                  aspect={i === 0 ? "aspect-[4/5] lg:aspect-auto lg:h-full lg:min-h-[720px]" : "aspect-[16/10]"}
                  sizes={i === 0 ? "(min-width: 1024px) 58vw, 100vw" : "(min-width: 1024px) 42vw, 100vw"}
                  card={{
                    href: href(locale, `/projects/${p.slug}`),
                    title: tr(p.title, locale),
                    location: tr(p.location, locale),
                    image: covers[p.slug]?.src ?? p.cover,
                    blur: covers[p.slug]?.blur,
                    tags: [t.projects[p.type], t.projects[p.purpose]],
                    placeholder: p.placeholder,
                    placeholderLabel: t.common.placeholder,
                  }}
                />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Why choose us */}
      <section className="relative overflow-hidden py-28 md:py-36">
        <div aria-hidden="true" className="blueprint pointer-events-none absolute inset-0 opacity-50" />
        <div className="container-bk relative">
          <SectionHeading eyebrow={t.home.whyEyebrow} title={t.home.whyTitle} />
          <div className="mt-16 grid border-t hairline md:grid-cols-2 lg:grid-cols-4">
            {t.home.why.map((w, i) => (
              <Reveal key={w.title} delay={i * 0.08} className="group relative border-b hairline p-8 lg:border-b-0 lg:border-r lg:last:border-r-0">
                <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-brand transition-transform duration-700 group-hover:scale-x-100" />
                <span className="font-display text-5xl text-accent/30 transition-colors duration-500 group-hover:text-accent">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="display-md mt-6">{w.title}</h3>
                <p className="mt-4 text-muted/75">{w.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="bg-alt py-28 md:py-36">
        <div className="container-bk grid gap-10 lg:grid-cols-2 lg:gap-24">
          <div className="lg:sticky lg:top-[calc(var(--header-h)+3rem)] lg:self-start">
            <SectionHeading eyebrow={t.home.processEyebrow} title={t.home.processTitle} />
          </div>
          <Process steps={t.home.process} />
        </div>
      </section>

      {testimonials.length > 0 && (
        <section className="bg-alt py-28">
          <div className="container-bk">
            <SectionHeading eyebrow={t.home.testimonialsEyebrow} title={t.home.testimonialsTitle} />
            <div className="mt-14 grid gap-6 md:grid-cols-2">
              {testimonials.map((q) => (
                <Reveal key={q.name}>
                  <figure className="glass h-full rounded-sm p-8">
                    <blockquote className="font-display text-2xl italic leading-snug">“{tr(q.quote, locale)}”</blockquote>
                    <figcaption className="mt-6 text-sm uppercase tracking-[0.2em] text-accent">
                      {q.name}
                      {q.project ? ` · ${tr(q.project, locale)}` : ""}
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Contact & enquiry */}
      <section id="enquiry" className="relative overflow-hidden border-t hairline py-28 md:py-36">
        <div aria-hidden="true" className="pointer-events-none absolute -right-40 top-0 h-[520px] w-[520px] rounded-full bg-brand/10 blur-[120px]" />
        <div className="container-bk relative grid gap-16 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <SectionHeading eyebrow={t.home.ctaEyebrow} title={tr(company.cta, locale)} body={t.home.ctaBody} />
            <div className="mt-12">
              <ContactBlock t={t} locale={locale} />
            </div>
          </div>
          <Reveal className="glass rounded-sm p-6 md:p-10">
            <EnquiryForm t={t.form} optionalLabel={t.common.optional} locale={locale} idPrefix="home" />
          </Reveal>
        </div>
      </section>
    </>
  );
}
