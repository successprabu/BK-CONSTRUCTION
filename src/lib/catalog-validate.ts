import type { Fact, Project, Property } from "./content";
import type { CatalogKind } from "./catalog";

type Bi = { en: string; ta: string };
const clean = (v: unknown, max: number) =>
  typeof v === "string" ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, max) : "";
const bi = (v: unknown, max: number): Bi => {
  const o = (v ?? {}) as Record<string, unknown>;
  return { en: clean(o.en, max), ta: clean(o.ta, max) };
};

export const PROJECT_TYPES = ["apartment", "house", "villa", "commercial"] as const;
export const PROPERTY_TYPES = ["apartment", "house", "villa", "plot", "commercial"] as const;

const PLACEHOLDER: Record<string, string> = {
  apartment: "/images/placeholders/commercial-2.webp",
  house: "/images/placeholders/residential-2.webp",
  villa: "/images/placeholders/residential-1.webp",
  commercial: "/images/placeholders/commercial-1.webp",
  plot: "/images/placeholders/plot-1.webp",
};

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70)
    .replace(/-+$/g, "");
}

export type ValidationError = { field: string; message: string };

function facts(v: unknown): Fact[] {
  if (!Array.isArray(v)) return [];
  return v
    .slice(0, 12)
    .map((f) => ({ label: bi((f as Fact)?.label, 60), value: bi((f as Fact)?.value, 120) }))
    .filter((f) => f.label.en && f.value.en);
}

/** Validate an item coming from the admin form. `existing` is the stored item when editing. */
export function validateItem(
  kind: CatalogKind,
  body: Record<string, unknown>,
  existing?: Project | Property,
): { ok: true; item: Project | Property } | { ok: false; errors: ValidationError[] } {
  const errors: ValidationError[] = [];
  const title = bi(body.title, 120);
  if (title.en.length < 3) errors.push({ field: "title", message: "Enter an English title (at least 3 characters)." });
  const location = bi(body.location, 120);
  if (location.en.length < 2) errors.push({ field: "location", message: "Enter the location in English." });
  const summary = bi(body.summary, 400);
  if (summary.en.length < 10) errors.push({ field: "summary", message: "Write a short English summary (at least 10 characters)." });

  const slug = existing?.slug ?? (clean(body.slug, 80) || slugify(title.en));
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) errors.push({ field: "slug", message: "Web address can use only a-z, 0-9 and dashes." });

  const common = {
    slug,
    placeholder: false,
    hidden: Boolean(body.hidden),
    title,
    location,
    summary,
    facts: facts(body.facts),
  };

  if (kind === "projects") {
    const type = clean(body.type, 20) as Project["type"];
    if (!(PROJECT_TYPES as readonly string[]).includes(type)) errors.push({ field: "type", message: "Choose the type of building." });
    const purpose = clean(body.purpose, 10) as Project["purpose"];
    if (purpose !== "client" && purpose !== "sale") errors.push({ field: "purpose", message: "Choose who it was built for." });
    const status = clean(body.status, 10) as Project["status"];
    if (status !== "completed" && status !== "ongoing") errors.push({ field: "status", message: "Choose completed or ongoing." });
    if (errors.length) return { ok: false, errors };
    const prev = existing as Project | undefined;
    const fallback = PLACEHOLDER[type];
    const item: Project = {
      ...common,
      type,
      purpose,
      status,
      featured: Boolean(body.featured),
      description: bi(body.description, 3000),
      cover: prev?.cover ?? fallback,
      gallery: prev?.gallery?.length ? prev.gallery : [fallback],
    };
    if (!item.description.en) item.description = { ...summary };
    return { ok: true, item };
  }

  const type = clean(body.type, 20) as Property["type"];
  if (!(PROPERTY_TYPES as readonly string[]).includes(type)) errors.push({ field: "type", message: "Choose the type of property." });
  const price = bi(body.price, 80);
  if (!price.en) price.en = "Price on request";
  if (!price.ta) price.ta = price.en === "Price on request" ? "விலைக்கு தொடர்பு கொள்ளவும்" : "";
  if (errors.length) return { ok: false, errors };
  const prev = existing as Property | undefined;
  const fallback = PLACEHOLDER[type];
  const item: Property = {
    ...common,
    type,
    builtByBK: Boolean(body.builtByBK),
    price,
    cover: prev?.cover ?? fallback,
    gallery: prev?.gallery?.length ? prev.gallery : [fallback],
  };
  return { ok: true, item };
}
