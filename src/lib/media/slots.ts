import { services } from "../content";
import { allProjects, allProperties } from "../catalog";

/**
 * Every place on the website where the admin can put images.
 * single  = one image (it replaces the previous one)
 * gallery = several images in order; the first is used as the cover
 */
export type MediaSlot = {
  id: string;
  group: string;
  label: string;
  kind: "single" | "gallery";
  /** image(s) shown until something is uploaded */
  defaults: string[];
  /** page to check the result on (without language prefix) */
  page: string;
  hint?: string;
};

const P = "/images/placeholders/";

export async function mediaSlots(): Promise<MediaSlot[]> {
  const [projects, properties] = await Promise.all([allProjects(), allProperties()]);
  return [
    { id: "home.hero", group: "Home page", label: "Hero — large photo at the top", kind: "single", defaults: [P + "hero.webp"], page: "/", hint: "Wide landscape photo, ideally 2400 px wide. A building at dusk looks best." },
    { id: "home.intro", group: "Home page", label: "“Who we are” photo", kind: "single", defaults: [P + "residential-2.webp"], page: "/", hint: "Portrait or square works well." },
    { id: "home.build", group: "Home page", label: "“Build with BK” card", kind: "single", defaults: [P + "residential-1.webp"], page: "/" },
    { id: "home.buy", group: "Home page", label: "“Buy from BK” card", kind: "single", defaults: [P + "commercial-2.webp"], page: "/" },

    { id: "about.expertise", group: "About Us page", label: "“Construction expertise” photo (next to 01 · 02 · 03)", kind: "single", defaults: [P + "building-works-1.webp"], page: "/about", hint: "Landscape 5:4, about 1600 × 1280 px. A building site or finished work; keep the subject in the centre." },

    ...(
      [
        ["about", "About Us"],
        ["services", "Services"],
        ["projects", "Projects"],
        ["real-estate", "Real Estate"],
        ["contact", "Contact"],
      ] as const
    ).map(([key, name]) => ({
      id: `banner.${key}`,
      group: "Page banners",
      label: `${name} page banner`,
      kind: "single" as const,
      defaults: [P + "hero.webp"],
      page: `/${key}`,
      hint: "Wide landscape photo. Text sits on the left, so keep the subject to the right.",
    })),

    ...services.map((s) => ({
      id: `service.${s.slug}`,
      group: "Services",
      label: s.title.en,
      kind: "single" as const,
      defaults: [s.image],
      page: `/services#${s.slug}`,
    })),

    ...projects.map((p) => ({
      id: `project.${p.slug}`,
      group: "Projects",
      label: p.title.en + (p.hidden ? " (hidden)" : ""),
      kind: "gallery" as const,
      defaults: p.gallery?.length ? p.gallery : [p.cover],
      page: `/projects/${p.slug}`,
      hint: "Use the arrows to choose the cover.",
    })),

    ...properties.map((p) => ({
      id: `property.${p.slug}`,
      group: "Homes & properties for sale",
      label: p.title.en + (p.hidden ? " (hidden)" : ""),
      kind: "gallery" as const,
      defaults: p.gallery?.length ? p.gallery : [p.cover],
      page: `/real-estate/${p.slug}`,
      hint: "Use the arrows to choose the cover.",
    })),
  ];
}

export async function findSlot(id: string): Promise<MediaSlot | undefined> {
  return (await mediaSlots()).find((s) => s.id === id);
}
