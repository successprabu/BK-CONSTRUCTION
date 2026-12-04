import { readMedia } from "./store";
import { findSlot } from "./slots";

export type SiteImage = { src: string; blur?: string; alt?: string };

/**
 * Images for a place on the site: what the admin uploaded, or the default(s).
 * Read at render time; pages refresh after uploads (revalidatePath) and every minute (ISR).
 */
export async function siteImages(slotId: string, fallback?: string[]): Promise<SiteImage[]> {
  const media = await readMedia().catch(() => ({}) as Awaited<ReturnType<typeof readMedia>>);
  const items = media[slotId];
  if (items?.length) return items.map((i) => ({ src: `/media/${i.file}`, blur: i.blur, alt: i.alt }));
  return (fallback ?? (await findSlot(slotId))?.defaults ?? []).map((src) => ({ src }));
}

export async function siteImage(slotId: string, fallback?: string): Promise<SiteImage | undefined> {
  return (await siteImages(slotId, fallback ? [fallback] : undefined))[0];
}

/** Whole media map at once (for listing pages with many cards). */
export async function coverMap(prefix: "project" | "property", defaults: Record<string, string>): Promise<Record<string, SiteImage>> {
  const media = await readMedia().catch(() => ({}) as Awaited<ReturnType<typeof readMedia>>);
  const out: Record<string, SiteImage> = {};
  for (const [slug, def] of Object.entries(defaults)) {
    const first = media[`${prefix}.${slug}`]?.[0];
    out[slug] = first ? { src: `/media/${first.file}`, blur: first.blur, alt: first.alt } : { src: def };
  }
  return out;
}
