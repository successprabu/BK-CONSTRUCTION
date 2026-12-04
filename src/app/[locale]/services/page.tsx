import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { Reveal, RevealText, ImageReveal } from "@/components/ui/Reveal";
import { ServiceIcon } from "@/components/ui/ServiceIcon";
import PointButton from "@/components/ui/PointButton";
import { services } from "@/lib/content";
import { getDictionary, href, isLocale, tr, trList } from "@/lib/i18n";
import { pageMeta } from "@/lib/meta";
import { siteImage } from "@/lib/media/resolve";

const SERVICE_ENQUIRY: Record<string, string> = {
  "residential-construction": "intent=build&type=house",
  "commercial-construction": "intent=build&type=commercial",
  "building-works": "intent=build&type=building-works",
  "real-estate-services": "intent=buy",
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale);
  return pageMeta(locale, "/services", t.services.title, t.meta.servicesDescription);
}

export default async function ServicesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const images = await Promise.all(services.map((s) => siteImage(`service.${s.slug}`, s.image)));

  return (
    <>
      <PageHero image={await bannerOf("services")} eyebrow={t.home.servicesEyebrow} title={t.services.title} intro={t.services.intro} />
      <div className="pb-24">
        {services.map((s, i) => {
          const img = images[i] ?? { src: s.image };
          return (
          <section key={s.slug} id={s.slug} className="scroll-mt-28 border-t hairline py-20 md:py-28">
            <div className={`container-bk grid items-center gap-12 lg:grid-cols-2 lg:gap-20 ${i % 2 ? "lg:[&>*:first-child]:order-2" : ""}`}>
              <ImageReveal className="aspect-[4/3] rounded-sm">
                <Image
                  src={img.src}
                  alt={img.alt ?? tr(s.title, locale)}
                  fill
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  {...(img.blur ? { placeholder: "blur" as const, blurDataURL: img.blur } : {})}
                  className="object-cover"
                />
              </ImageReveal>
              <div>
                <Reveal className="flex items-center gap-4">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full border border-brand/50">
                    <ServiceIcon name={s.icon} className="h-6 w-6 text-accent" />
                  </span>
                  <span className="font-display text-xl text-accent">{String(i + 1).padStart(2, "0")}</span>
                </Reveal>
                <RevealText text={tr(s.title, locale)} className="display-lg mt-6" />
                <Reveal delay={0.1}>
                  <p className="mt-6 text-lg leading-relaxed text-muted/80">{tr(s.summary, locale)}</p>
                  <ul className="mt-8 space-y-3">
                    {trList(s.points, locale).map((p) => (
                      <li key={p} className="flex items-start gap-3 text-fg/90">
                        <Check className="mt-1 h-4 w-4 shrink-0 text-accent" aria-hidden="true" /> {p}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-10">
                    <PointButton href={href(locale, `/contact?${SERVICE_ENQUIRY[s.slug] ?? ""}`)} variant="outline">
                      {t.hero.consult}
                    </PointButton>
                  </div>
                </Reveal>
              </div>
            </div>
          </section>
          );
        })}
      </div>
    </>
  );
}

async function bannerOf(key: string) {
  const img = await siteImage(`banner.${key}`);
  return img?.blur ? img : undefined;
}
