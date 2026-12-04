/**
 * Live projects and property listings, editable in /admin.
 * Stored as JSON in the persistent data folder (outside the app folder, like enquiries and photos).
 * Until the admin saves something, the defaults from content/projects.json and content/properties.json are used.
 */
import path from "node:path";
import { dataDir } from "./enquiries/store";
import { defaultProjects, defaultProperties, type Project, type Property } from "./content";
import { exclusive, readJson, writeJsonAtomic } from "./storage";

export type CatalogKind = "projects" | "properties";
type Item<K extends CatalogKind> = K extends "projects" ? Project : Property;

const file = (kind: CatalogKind) => path.join(dataDir(), "catalog", `${kind}.json`);
const defaults = { projects: defaultProjects, properties: defaultProperties };

async function readAll<K extends CatalogKind>(kind: K): Promise<Item<K>[]> {
  const saved = await readJson<Item<K>[] | null>(file(kind), null).catch(() => null);
  return (Array.isArray(saved) ? saved : (defaults[kind] as Item<K>[])).map((x) => ({ ...x }));
}

/** Everything, including hidden drafts (admin). */
export const allProjects = () => readAll("projects");
export const allProperties = () => readAll("properties");

/** What visitors see. */
export const getProjects = async () => (await allProjects()).filter((p) => !p.hidden);
export const getProperties = async () => (await allProperties()).filter((p) => !p.hidden);
export const getProject = async (slug: string) => (await getProjects()).find((p) => p.slug === slug);
export const getProperty = async (slug: string) => (await getProperties()).find((p) => p.slug === slug);
export const featuredProjects = async () => (await getProjects()).filter((p) => p.featured).slice(0, 3);

/** Apply a change to the stored list atomically and return the new list. */
export function updateCatalog<K extends CatalogKind>(kind: K, change: (list: Item<K>[]) => Item<K>[]): Promise<Item<K>[]> {
  return exclusive(file(kind), async () => {
    const next = change(await readAll(kind));
    await writeJsonAtomic(file(kind), next);
    return next;
  });
}
