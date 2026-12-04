import type { CatalogKind } from "./catalog";

/** /admin/projects and /admin/listings → which catalog they edit, and their wording. */
export const SECTIONS = {
  projects: { kind: "projects" as CatalogKind, title: "Projects", one: "project", publicPath: "/projects", mediaPrefix: "project" },
  listings: { kind: "properties" as CatalogKind, title: "Homes for sale", one: "listing", publicPath: "/real-estate", mediaPrefix: "property" },
} as const;
export type SectionKey = keyof typeof SECTIONS;
export const isSection = (s: string): s is SectionKey => s in SECTIONS;
