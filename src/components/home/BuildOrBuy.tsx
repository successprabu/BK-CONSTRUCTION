import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Building2, Castle, Check, Home, Store, type LucideIcon } from "lucide-react";
import PointButton from "../ui/PointButton";
import { Reveal } from "../ui/Reveal";
import { SectionHeading } from "../ui/SectionHeading";
import { href, type Dictionary, type Locale } from "@/lib/i18n";

const TYPE_ICON: Record<string, LucideIcon> = { apartment: Building2, house: Home, villa: Castle, commercial: Store };

/** The two ways to work with BK — build on your land, or buy a home BK built — and what BK builds. */
type Img = { src: string; blur?: string };

export function BuildOrBuy({ t, locale, buildImage, buyImage }: { t: Dictionary; locale: Locale; buildImage: Img; buyImage: Img }) {
  const h = t.home;
  const cards = [
    { key: "build", data: h.build, image: buildImage, href: href(locale, "/contact?intent=build"), dark: false },
    { key: "buy", data: h.buy, image: buyImage, href: href(locale, "/real-estate"), dark: true },
  ] as const;

  return (
    <section className="bg-alt py-24 md:py-32">
      <div className="container-bk">
        <SectionHeading eyebrow={h.buildBuyEyebrow} title={h.buildBuyTitle} body={h.buildBuyBody} />

        <div className="mt-14 grid gap-6 lg:grid-cols-2">
          {cards.map((c, i) => (
            <Reveal key={c.key} delay={i * 0.1} className="h-full min-w-0">
              <article
                className={`group flex h-full flex-col overflow-hidden rounded-xl border shadow-[0_24px_60px_-30px_rgb(11_36_71/.45)] ${
                  c.dark ? "theme-dark border-transparent bg-[#0b2447]" : "border-line bg-white"
                }`}
              >
                <div className="img-zoom relative aspect-[16/8] overflow-hidden">
                  <Image src={c.image.src} alt="" fill sizes="(min-width: 1024px) 50vw, 100vw" {...(c.image.blur ? { placeholder: "blur" as const, blurDataURL: c.image.blur } : {})} className="object-cover" />
                  {/* the photo fades into the card body (white or navy), so image and text read as one piece */}
                  <div aria-hidden="true" className={`absolute inset-0 bg-gradient-to-t ${c.dark ? "from-[#0b2447] via-[#0b2447]/35" : "from-white via-white/35"} to-transparent`} />
                  <span className="absolute left-5 top-5 rounded-full bg-brand px-3 py-1 text-xs font-bold uppercase tracking-[0.12em] text-white">{c.data.tag}</span>
                </div>
                <div className="relative -mt-14 flex flex-1 flex-col px-7 pb-7 md:px-9 md:pb-9">
                  <h3 className="display-lg">{c.data.title}</h3>
                  <p className="mt-4 text-lg leading-relaxed text-muted">{c.data.body}</p>
                  <ul className="mt-6 space-y-2.5">
                    {c.data.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-3 text-fg/90">
                        <Check className="mt-1 h-4 w-4 shrink-0 text-accent" aria-hidden="true" /> {pt}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto pt-8">
                    <PointButton href={c.href} variant={c.dark ? "solid" : "outline"}>
                      {c.data.cta}
                    </PointButton>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        <div className="mt-20">
          <Reveal>
            <span className="eyebrow">{h.typesEyebrow}</span>
            <h3 className="display-md mt-4">{h.typesTitle}</h3>
          </Reveal>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {h.types.map((ty, i) => {
              const Icon = TYPE_ICON[ty.key] ?? Home;
              return (
                <li key={ty.key}>
                  <Reveal delay={i * 0.06} className="h-full">
                    <div className="group flex h-full flex-col rounded-xl border border-line bg-white p-6 transition-shadow duration-500 hover:shadow-[0_18px_40px_-20px_rgb(11_36_71/.35)]">
                      <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#0b2447] text-brand transition-transform duration-500 group-hover:-translate-y-0.5">
                        <Icon className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
                      </span>
                      <h4 className="display-md mt-5">{ty.title}</h4>
                      <p className="mt-2 text-muted">{ty.body}</p>
                      <div className="mt-auto flex flex-wrap gap-x-5 gap-y-2 pt-5 text-sm font-bold">
                        <Link href={href(locale, `/contact?intent=build&type=${ty.key}`)} className="link-underline inline-flex items-center gap-1 text-accent">
                          {h.forYou} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                        {ty.key !== "commercial" && (
                          <Link href={href(locale, "/real-estate")} className="link-underline inline-flex items-center gap-1 text-fg">
                            {h.forSale} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>
                        )}
                      </div>
                    </div>
                  </Reveal>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
