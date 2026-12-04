import Image from "next/image";
import type { ReactNode } from "react";
import { ImageReveal } from "./Reveal";

type Img = { src: string; alt?: string; blur?: string };

/**
 * A photo that bleeds to the page edge and fades into the section background,
 * with the text beside it — so image and text read as one piece instead of a boxed picture.
 * `side` = where the photo sits on desktop. `tone` = section background (white page or soft alt).
 */
export function BlendSection({
  image,
  alt,
  side = "left",
  tone = "page",
  priority = false,
  id,
  className = "",
  children,
}: {
  image: Img;
  alt: string;
  side?: "left" | "right";
  tone?: "page" | "alt";
  priority?: boolean;
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  const bg = tone === "alt" ? "bg-alt" : "bg-page";
  const from = tone === "alt" ? "from-alt" : "from-page";
  const via = tone === "alt" ? "via-alt/70" : "via-page/70";
  const left = side === "left";

  return (
    <section id={id} className={`relative overflow-hidden ${bg} ${className}`}>
      <div className={`relative h-[320px] w-full sm:h-[440px] lg:absolute lg:inset-y-0 lg:h-auto lg:w-[54%] ${left ? "lg:left-0" : "lg:right-0"}`}>
        <ImageReveal className="h-full w-full">
          <Image
            src={image.src}
            alt={image.alt || alt}
            fill
            priority={priority}
            sizes="(min-width: 1024px) 54vw, 100vw"
            {...(image.blur ? { placeholder: "blur" as const, blurDataURL: image.blur } : {})}
            className="object-cover"
          />
        </ImageReveal>
        {/* soft edges: bottom on mobile; the text side, top and bottom on desktop */}
        <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t ${from} to-transparent`} />
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-y-0 hidden w-2/5 ${from} ${via} to-transparent lg:block ${left ? "right-0 bg-gradient-to-l" : "left-0 bg-gradient-to-r"}`}
        />
        <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 top-0 hidden h-24 bg-gradient-to-b ${from} to-transparent lg:block`} />
      </div>

      <div className="container-bk relative grid items-center pb-16 lg:min-h-[640px] lg:grid-cols-2 lg:py-24">
        <div className={`-mt-14 lg:mt-0 ${left ? "lg:col-start-2 lg:pl-10" : "lg:pr-10"}`}>{children}</div>
      </div>
    </section>
  );
}
