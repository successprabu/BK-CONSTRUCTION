import type { MetadataRoute } from "next";
import { getProjects, getProperties } from "@/lib/catalog";
import { locales } from "@/lib/i18n";
import { SITE_URL } from "@/lib/site";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, properties] = await Promise.all([getProjects(), getProperties()]);
  const paths = [
    { path: "", priority: 1 },
    { path: "/about", priority: 0.7 },
    { path: "/services", priority: 0.9 },
    { path: "/projects", priority: 0.9 },
    { path: "/real-estate", priority: 0.8 },
    { path: "/contact", priority: 0.9 },
    ...projects.map((p) => ({ path: `/projects/${p.slug}`, priority: 0.6 })),
    ...properties.map((p) => ({ path: `/real-estate/${p.slug}`, priority: 0.6 })),
  ];
  const now = new Date();
  return paths.flatMap(({ path, priority }) =>
    locales.map((locale) => ({
      url: `${SITE_URL}/${locale}${path}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority,
      alternates: { languages: Object.fromEntries(locales.map((l) => [l, `${SITE_URL}/${l}${path}`])) },
    })),
  );
}
