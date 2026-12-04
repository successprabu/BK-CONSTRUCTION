import type { Metadata } from "next";
import type { Locale } from "./i18n";

/** Per-page metadata with canonical + hreflang alternates. path is without locale, e.g. "/projects". */
export function pageMeta(locale: Locale, path: string, title: string, description: string, image?: string): Metadata {
  return {
    title,
    description,
    alternates: {
      canonical: `/${locale}${path}`,
      languages: { en: `/en${path}`, ta: `/ta${path}`, "x-default": `/en${path}` },
    },
    openGraph: { title, description, url: `/${locale}${path}`, ...(image ? { images: [{ url: image }] } : {}) },
  };
}
