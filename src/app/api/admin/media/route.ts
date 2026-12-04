import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getSession, isSameOrigin } from "@/lib/auth";
import { findSlot } from "@/lib/media/slots";
import { MAX_GALLERY, addImages, readMedia, removeImage, reorderImages, setAlt } from "@/lib/media/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_FILE = 15 * 1024 * 1024;
const MAX_FILES = 20;

async function guard(req: Request) {
  if (!(await getSession())) return NextResponse.json({ error: "Please sign in again." }, { status: 401 });
  if (!(await isSameOrigin(req))) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  return null;
}

/** Refresh every page so the new images show immediately. */
function refreshSite() {
  revalidatePath("/", "layout");
}

/** Upload: multipart form with `slot` and one or more `files`. */
export async function POST(req: Request) {
  const denied = await guard(req);
  if (denied) return denied;
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "Upload could not be read." }, { status: 400 });
  }
  const slot = await findSlot(String(form.get("slot") || ""));
  if (!slot) return NextResponse.json({ error: "Unknown place." }, { status: 400 });
  const files = form.getAll("files").filter((f): f is File => typeof f === "object" && "arrayBuffer" in f);
  if (!files.length) return NextResponse.json({ error: "Choose at least one image." }, { status: 400 });
  if (files.length > MAX_FILES) return NextResponse.json({ error: `Up to ${MAX_FILES} images at a time.` }, { status: 400 });
  const tooBig = files.find((f) => f.size > MAX_FILE);
  if (tooBig) return NextResponse.json({ error: `${tooBig.name} is larger than 15 MB.` }, { status: 413 });
  if (slot.kind === "gallery") {
    const existing = (await readMedia())[slot.id]?.length ?? 0;
    if (existing + files.length > MAX_GALLERY) {
      return NextResponse.json({ error: `A gallery holds up to ${MAX_GALLERY} images. Remove some first.` }, { status: 400 });
    }
  }
  try {
    const buffers = await Promise.all(files.map(async (f) => Buffer.from(await f.arrayBuffer())));
    const items = await addImages(slot.id, slot.kind, slot.kind === "single" ? buffers.slice(-1) : buffers);
    refreshSite();
    return NextResponse.json({ items });
  } catch (err) {
    console.error("[media] upload failed", err);
    return NextResponse.json({ error: "That file isn't a supported image (use JPG, PNG or WebP)." }, { status: 415 });
  }
}

/** Reorder ({ slot, order: [ids] }) or set alt text ({ slot, id, alt }). */
export async function PATCH(req: Request) {
  const denied = await guard(req);
  if (denied) return denied;
  const body = (await req.json().catch(() => ({}))) as { slot?: string; order?: unknown; id?: string; alt?: unknown };
  const slot = await findSlot(String(body.slot || ""));
  if (!slot) return NextResponse.json({ error: "Unknown place." }, { status: 400 });
  let items;
  if (Array.isArray(body.order)) items = await reorderImages(slot.id, body.order.map(String).slice(0, MAX_GALLERY));
  else if (body.id && typeof body.alt === "string") items = await setAlt(slot.id, body.id, body.alt);
  else return NextResponse.json({ error: "Nothing to change." }, { status: 400 });
  refreshSite();
  return NextResponse.json({ items });
}

/** Remove one image: { slot, id }. */
export async function DELETE(req: Request) {
  const denied = await guard(req);
  if (denied) return denied;
  const body = (await req.json().catch(() => ({}))) as { slot?: string; id?: string };
  const slot = await findSlot(String(body.slot || ""));
  if (!slot || !body.id) return NextResponse.json({ error: "Unknown image." }, { status: 400 });
  const items = await removeImage(slot.id, String(body.id));
  refreshSite();
  return NextResponse.json({ items });
}
