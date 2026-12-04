import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { allProjects, allProperties } from "@/lib/catalog";
import { SECTIONS, isSection } from "@/lib/admin-sections";
import { AdminBar } from "@/components/admin/AdminBar";
import { CatalogForm } from "@/components/admin/CatalogForm";

export default async function EditItem({ params }: { params: Promise<{ section: string; slug: string }> }) {
  const session = await requireAdmin();
  const { section, slug } = await params;
  if (!isSection(section)) notFound();
  const cfg = SECTIONS[section];
  const items = cfg.kind === "projects" ? await allProjects() : await allProperties();
  const item = slug === "new" ? undefined : items.find((i) => i.slug === slug);
  if (slug !== "new" && !item) notFound();

  return (
    <>
      <AdminBar user={session.u} active={section} />
      <main className="container-bk py-10">
        <Link href={`/admin/${section}`} className="inline-flex items-center gap-2 text-sm text-muted hover:text-accent">
          <ArrowLeft className="h-4 w-4" /> All {cfg.title.toLowerCase()}
        </Link>
        <h1 className="display-md mt-4">{item ? `Edit ${cfg.one}` : `Add ${cfg.one}`}</h1>
        <CatalogForm section={section} item={item ?? null} />
      </main>
    </>
  );
}
