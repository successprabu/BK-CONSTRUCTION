import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/layout/PageHero";
import { Reveal, ImageReveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import PointButton from "@/components/ui/PointButton";
import { company } from "@/lib/content";
import { getDictionary, href, isLocale, tr } from "@/lib/i18n";
import { pageMeta } from "@/lib/meta";
import { siteImage } from "@/lib/media/resolve";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale);
  return pageMeta(locale, "/about", t.about.title, t.meta.aboutDescription);
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const a = t.about;

  const expertiseImg = await siteImage("about.expertise");

  const pillars = [
    { title: a.expertiseTitle, body: a.expertise },
    { title: a.qualityTitle, body: a.quality },
    { title: a.customerTitle, body: a.customer },
  ];

  return (
    <>
      <PageHero image={await bannerOf("about")} eyebrow={company.name} title={a.title} intro={a.intro} />

      <section className="py-24 md:py-32">
        <div className="container-bk grid gap-8 md:grid-cols-2">
          {[
            { title: a.visionTitle, body: a.vision },
            { title: a.missionTitle, body: a.mission },
          ].map((b, i) => (
            <Reveal key={b.title} delay={i * 0.1} className="glass relative overflow-hidden rounded-sm p-10 md:p-14">
              <span aria-hidden="true" className="absolute right-6 top-4 font-display text-[7rem] leading-none text-accent/10">{i + 1}</span>
              <span className="eyebrow">{b.title}</span>
              <p className="display-md mt-6 text-balance">{b.body}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="bg-alt py-24 md:py-32">
        <div className="container-bk grid items-center gap-16 lg:grid-cols-2">
          <ImageReveal className="aspect-[5/4] rounded-sm">
            <Image
              src={expertiseImg?.src ?? "/images/placeholders/building-works-1.webp"}
              alt={expertiseImg?.alt ?? ""}
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              placeholder={expertiseImg?.blur ? "blur" : "empty"}
              blurDataURL={expertiseImg?.blur}
              className="object-cover"
            />
          </ImageReveal>
          <div className="space-y-12">
            {pillars.map((p, i) => (
              <Reveal key={p.title} delay={i * 0.08}>
                <h2 className="display-md flex items-baseline gap-4">
                  <span className="font-display text-lg text-accent">0{i + 1}</span>
                  {p.title}
                </h2>
                <p className="mt-4 max-w-xl text-lg text-muted/80">{p.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 md:py-32">
        <div className="container-bk">
          <SectionHeading eyebrow={company.shortName} title={a.valuesTitle} />
          <div className="mt-14 grid gap-px overflow-hidden rounded-sm border hairline bg-fg/10 sm:grid-cols-2 lg:grid-cols-4">
            {a.values.map((v, i) => (
              <Reveal key={v.title} delay={i * 0.07} className="group bg-page p-8 transition-colors duration-500 hover:bg-raised">
                <span aria-hidden="true" className="block h-px w-10 bg-brand transition-all duration-500 group-hover:w-20" />
                <h3 className="display-md mt-6">{v.title}</h3>
                <p className="mt-3 text-muted/75">{v.body}</p>
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-16 flex flex-wrap items-center justify-between gap-6 border-t hairline pt-10">
            <p className="display-md max-w-2xl">{tr(company.cta, locale)}</p>
            <PointButton href={href(locale, "/contact")}>{t.hero.consult}</PointButton>
          </Reveal>
        </div>
      </section>
    </>
  );
}

async function bannerOf(key: string) {
  const img = await siteImage(`banner.${key}`);
  return img?.blur ? img : undefined;
}
