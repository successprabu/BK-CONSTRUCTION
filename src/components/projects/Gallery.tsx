"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, Keyboard, Navigation } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import "swiper/css";
import "swiper/css/navigation";

type Labels = { open: string; close: string; prev: string; next: string };

/** Project / property gallery: Swiper carousel + full-screen lightbox. */
export function Gallery({ images, alt, alts, labels }: { images: string[]; alt: string; alts?: (string | undefined)[]; labels: Labels }) {
  const altFor = (i: number) => alts?.[i] || `${alt} — ${i + 1}`;
  const [index, setIndex] = useState(0);
  const [full, setFull] = useState(false);
  const main = useRef<SwiperType | null>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => {
    setFull(false);
    requestAnimationFrame(() => opener.current?.focus());
  }, []);

  useEffect(() => {
    if (!full) return;
    document.documentElement.style.overflow = "hidden";
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [full, close]);

  if (!images.length) return null;
  const navBtn = "flex h-12 w-12 items-center justify-center rounded-full border border-fg/25 bg-page/50 text-fg backdrop-blur transition-colors hover:border-brand hover:bg-brand hover:text-white disabled:opacity-30";

  return (
    <div>
      <div className="theme-dark relative overflow-hidden rounded-md">
        <Swiper
          modules={[Navigation, Keyboard, A11y]}
          onSwiper={(s) => (main.current = s)}
          onSlideChange={(s) => setIndex(s.realIndex)}
          keyboard={{ enabled: true }}
          a11y={{ prevSlideMessage: labels.prev, nextSlideMessage: labels.next }}
          speed={700}
          slidesPerView={1}
        >
          {images.map((src, i) => (
            <SwiperSlide key={src + i}>
              <div className="relative aspect-[16/10]">
                <Image src={src} alt={altFor(i)} fill sizes="(min-width: 1280px) 1200px, 100vw" priority={i === 0} className="object-cover" />
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex items-center justify-between p-5">
          <span className="pointer-events-auto rounded-full bg-page/60 px-4 py-2 text-sm tabular-nums text-fg backdrop-blur">
            {String(index + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}
          </span>
          <div className="pointer-events-auto flex gap-2">
            <button type="button" aria-label={labels.prev} className={navBtn} onClick={() => main.current?.slidePrev()} disabled={index === 0}>
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button type="button" aria-label={labels.next} className={navBtn} onClick={() => main.current?.slideNext()} disabled={index === images.length - 1}>
              <ChevronRight className="h-5 w-5" />
            </button>
            <button ref={opener} type="button" aria-label={labels.open} className={navBtn} onClick={() => setFull(true)}>
              <Expand className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      {images.length > 1 && (
        <div className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-6">
          {images.map((src, i) => (
            <button
              key={src + i}
              type="button"
              aria-label={`${alt} — ${i + 1}`}
              aria-current={i === index}
              onClick={() => main.current?.slideTo(i)}
              className={`relative aspect-[4/3] overflow-hidden rounded-sm border transition-all ${i === index ? "border-brand" : "border-transparent opacity-55 hover:opacity-100"}`}
            >
              <Image src={src} alt="" fill sizes="160px" className="object-cover" />
            </button>
          ))}
        </div>
      )}

      {full &&
        createPortal(
          <div role="dialog" aria-modal="true" aria-label={alt} className="theme-dark fixed inset-0 z-[90] flex flex-col bg-page/97">
            <div className="flex items-center justify-between p-4 md:p-6">
              <span className="text-sm tabular-nums text-fg/80">
                {index + 1} / {images.length}
              </span>
              <button ref={closeBtn} type="button" aria-label={labels.close} className={navBtn} onClick={close}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="relative flex-1">
              <Swiper
                modules={[Navigation, Keyboard, A11y]}
                initialSlide={index}
                onSlideChange={(s) => {
                  setIndex(s.realIndex);
                  main.current?.slideTo(s.realIndex, 0);
                }}
                keyboard={{ enabled: true }}
                navigation
                speed={600}
                className="h-full"
              >
                {images.map((src, i) => (
                  <SwiperSlide key={src + i}>
                    <div className="relative h-full w-full">
                      <Image src={src} alt={altFor(i)} fill sizes="100vw" className="object-contain" />
                    </div>
                  </SwiperSlide>
                ))}
              </Swiper>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
