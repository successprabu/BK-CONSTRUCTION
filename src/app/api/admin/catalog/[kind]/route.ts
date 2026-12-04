import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getSession, isSameOrigin } from "@/lib/auth";
import { allProjects, allProperties, updateCatalog, type CatalogKind } from "@/lib/catalog";
import { validateItem, type ValidationError } from "@/lib/catalog-validate";
import { clearSlot } from "@/lib/media/store";
import type { Project, Property } from "@/lib/content";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Params = { params: Promise<{ kind: string }> };
type AnyItem = Project | Property;

async function guard(req: Request, params: Params["params"]) {
  if (!(await getSession())) return { res: NextResponse.json({ error: "Please sign in again." }, { status: 401 }) };
  if (!(await isSameOrigin(req))) return { res: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  const { kind } = await params;
  if (kind !== "projects" && kind !== "properties") return { res: NextResponse.json({ error: "Not found" }, { status: 404 }) };
  return { kind: kind as CatalogKind };
}

const list = (kind: CatalogKind) => (kind === "projects" ? allProjects() : allProperties()) as Promise<AnyItem[]>;
const mediaPrefix = (kind: CatalogKind) => (kind === "projects" ? "project" : "property");
const refresh = () => revalidatePath("/", "layout");
const invalid = (errors: ValidationError[]) => NextResponse.json({ errors }, { status: 422 });

/** Create. Body: the item fields. */
export async function POST(req: Request, { params }: Params) {
  const g = await guard(req, params);
  if (g.res) return g.res;
  const kind = g.kind!;
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const result = validateItem(kind, body);
  if (!result.ok) return invalid(result.errors);
  const item = result.item;
  if ((await list(kind)).some((x) => x.slug === item.slug)) {
    return invalid([{ field: "slug", message: "Another entry already uses this web address. Change the title or the address." }]);
  }
  await updateCatalog(kind, (items) => [item as never, ...items]);
  refresh();
  return NextResponse.json({ item }, { status: 201 });
}

/** Update. Body: { slug, ...fields } — the web address (slug) itself never changes. */
export async function PUT(req: Request, { params }: Params) {
  const g = await guard(req, params);
  if (g.res) return g.res;
  const kind = g.kind!;
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const existing = (await list(kind)).find((x) => x.slug === body.slug);
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const result = validateItem(kind, body, existing);
  if (!result.ok) return invalid(result.errors);
  await updateCatalog(kind, (items) => items.map((x) => ((x as AnyItem).slug === existing.slug ? (result.item as never) : x)));
  refresh();
  return NextResponse.json({ item: result.item });
}

/** Quick changes from the list: { order: [slugs] } or { slug, hidden } or { slug, featured }. */
export async function PATCH(req: Request, { params }: Params) {
  const g = await guard(req, params);
  if (g.res) return g.res;
  const kind = g.kind!;
  const body = (await req.json().catch(() => ({}))) as { order?: unknown; slug?: string; hidden?: unknown; featured?: unknown };
  const items = await updateCatalog(kind, (current) => {
    if (Array.isArray(body.order)) {
      const order = body.order.map(String);
      const bySlug = new Map(current.map((x) => [(x as AnyItem).slug, x]));
      const next = order.map((s) => bySlug.get(s)).filter(Boolean) as typeof current;
      for (const x of current) if (!order.includes((x as AnyItem).slug)) next.push(x);
      return next;
    }
    return current.map((x) => {
      const it = x as AnyItem;
      if (it.slug !== body.slug) return x;
      const copy = { ...it };
      if (typeof body.hidden === "boolean") copy.hidden = body.hidden;
      if (typeof body.featured === "boolean" && kind === "projects") (copy as Project).featured = body.featured;
      return copy as never;
    });
  });
  refresh();
  return NextResponse.json({ items });
}

/** Delete: { slug }. Also removes its uploaded photos. */
export async function DELETE(req: Request, { params }: Params) {
  const g = await guard(req, params);
  if (g.res) return g.res;
  const kind = g.kind!;
  const { slug } = (await req.json().catch(() => ({}))) as { slug?: string };
  if (!slug || !(await list(kind)).some((x) => x.slug === slug)) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const items = await updateCatalog(kind, (current) => current.filter((x) => (x as AnyItem).slug !== slug));
  await clearSlot(`${mediaPrefix(kind)}.${slug}`);
  refresh();
  return NextResponse.json({ items });
}
