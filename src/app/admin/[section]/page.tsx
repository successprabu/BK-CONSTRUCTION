import Link from "next/link";
import { notFound } from "next/navigation";
import { Plus } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { allProjects, allProperties } from "@/lib/catalog";
import { coverMap } from "@/lib/media/resolve";
import { SECTIONS, isSection } from "@/lib/admin-sections";
import { AdminBar } from "@/components/admin/AdminBar";
import { CatalogList } from "@/components/admin/CatalogList";

export default async function SectionList({ params, searchParams }: { params: Promise<{ section: string }>; searchParams: Promise<{ saved?: string }> }) {
  const session = await requireAdmin();
  const { section } = await params;
  if (!isSection(section)) notFound();
  const cfg = SECTIONS[section];
  const items = cfg.kind === "projects" ? await allProjects() : await allProperties();
  const covers = await coverMap(cfg.mediaPrefix as "project" | "property", Object.fromEntries(items.map((i) => [i.slug, i.cover])));
  const { saved } = await searchParams;

  return (
    <>
      <AdminBar user={session.u} active={section} />
      <main className="container-bk py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="display-md">{cfg.title}</h1>
            <p className="mt-2 max-w-2xl text-muted">
              {section === "projects"
                ? "Projects shown on the Projects page — both homes built for clients and BK's own developments. Starred projects appear on the home page (first 3)."
                : "Homes and property shown on the Real Estate page — apartments, houses and villas built by BK, plus plots and commercial spaces."}
            </p>
          </div>
          <Link href={`/admin/${section}/new`} className="inline-flex items-center gap-2 rounded-md bg-brand px-4 py-2.5 text-sm font-bold text-white">
            <Plus className="h-4 w-4" /> Add {cfg.one}
          </Link>
        </div>
        {saved && (
          <p role="status" className="mt-6 rounded-md border border-emerald-600/30 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            Saved “{saved}”. It is live on the website now.
          </p>
        )}
        <CatalogList
          section={section}
          initial={items.map((i) => ({
            slug: i.slug,
            title: i.title.en,
            type: i.type,
            badge: "purpose" in i ? (i.purpose === "sale" ? "Built & sold by BK" : "Built for client") : i.builtByBK ? "Built by BK" : "",
            status: "status" in i ? i.status : undefined,
            hidden: Boolean(i.hidden),
            featured: "featured" in i ? Boolean(i.featured) : undefined,
            placeholder: Boolean(i.placeholder),
            cover: covers[i.slug]?.src ?? i.cover,
          }))}
        />
      </main>
    </>
  );
}
