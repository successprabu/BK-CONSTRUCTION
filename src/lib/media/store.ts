import { promises as fs } from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { dataDir } from "../enquiries/store";
import { exclusive, readJson, writeJsonAtomic } from "../storage";

export type MediaItem = {
  id: string;
  /** path under the media folder, served at /media/<file> */
  file: string;
  width: number;
  height: number;
  /** tiny blurred preview (data URL) shown while the image loads */
  blur: string;
  alt?: string;
  uploadedAt: string;
};

type MediaFile = { version: 1; slots: Record<string, MediaItem[]> };

export const mediaRoot = () => path.join(dataDir(), "media");
const mediaJson = () => path.join(mediaRoot(), "media.json");
export const MAX_GALLERY = 30;

export async function readMedia(): Promise<Record<string, MediaItem[]>> {
  return (await readJson<MediaFile>(mediaJson(), { version: 1, slots: {} })).slots;
}

function update<T>(fn: (slots: Record<string, MediaItem[]>) => Promise<T> | T): Promise<T> {
  return exclusive(mediaJson(), async () => {
    const data = await readJson<MediaFile>(mediaJson(), { version: 1, slots: {} });
    const result = await fn(data.slots);
    await writeJsonAtomic(mediaJson(), data);
    return result;
  });
}

const safeDir = (slot: string) => slot.replace(/[^a-z0-9.-]/gi, "-").toLowerCase();

/** Process uploaded images (orient, resize ≤2400px, WebP, strip metadata) and add them to a slot. */
export async function addImages(slot: string, kind: "single" | "gallery", buffers: Buffer[]): Promise<MediaItem[]> {
  const sharp = (await import("sharp")).default;
  const dir = path.join(mediaRoot(), "files", safeDir(slot));
  await fs.mkdir(dir, { recursive: true });

  const created: MediaItem[] = [];
  for (const buf of buffers) {
    const id = crypto.randomBytes(6).toString("hex");
    const img = sharp(buf, { failOn: "error" }).rotate();
    const { data, info } = await img
      .resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer({ resolveWithObject: true });
    const tiny = await sharp(data).resize(20).webp({ quality: 40 }).toBuffer();
    const file = `${safeDir(slot)}/${id}.webp`;
    await fs.writeFile(path.join(mediaRoot(), "files", file), data);
    created.push({
      id,
      file,
      width: info.width,
      height: info.height,
      blur: `data:image/webp;base64,${tiny.toString("base64")}`,
      uploadedAt: new Date().toISOString(),
    });
  }

  const removed: MediaItem[] = [];
  const items = await update((slots) => {
    const current = slots[slot] ?? [];
    if (kind === "single") {
      removed.push(...current);
      slots[slot] = created.slice(-1);
    } else {
      slots[slot] = [...current, ...created].slice(0, MAX_GALLERY);
    }
    return slots[slot];
  });
  await Promise.all(removed.map((r) => fs.unlink(path.join(mediaRoot(), "files", r.file)).catch(() => {})));
  return items;
}

export async function removeImage(slot: string, id: string): Promise<MediaItem[]> {
  let gone: MediaItem | undefined;
  const items = await update((slots) => {
    const current = slots[slot] ?? [];
    gone = current.find((i) => i.id === id);
    slots[slot] = current.filter((i) => i.id !== id);
    if (!slots[slot].length) delete slots[slot];
    return slots[slot] ?? [];
  });
  if (gone) await fs.unlink(path.join(mediaRoot(), "files", gone.file)).catch(() => {});
  return items;
}

/** Remove every image of a place (used when a project or listing is deleted). */
export async function clearSlot(slot: string): Promise<void> {
  let gone: MediaItem[] = [];
  await update((slots) => {
    gone = slots[slot] ?? [];
    delete slots[slot];
  });
  await Promise.all(gone.map((g) => fs.unlink(path.join(mediaRoot(), "files", g.file)).catch(() => {})));
}

export function reorderImages(slot: string, order: string[]): Promise<MediaItem[]> {
  return update((slots) => {
    const current = slots[slot] ?? [];
    const byId = new Map(current.map((i) => [i.id, i]));
    const next = order.map((id) => byId.get(id)).filter((i): i is MediaItem => Boolean(i));
    for (const i of current) if (!order.includes(i.id)) next.push(i);
    slots[slot] = next;
    return next;
  });
}

export function setAlt(slot: string, id: string, alt: string): Promise<MediaItem[]> {
  return update((slots) => {
    const current = slots[slot] ?? [];
    const item = current.find((i) => i.id === id);
    if (item) item.alt = alt.slice(0, 200) || undefined;
    return current;
  });
}

/** Absolute path of a stored file, or null if the request tries to leave the media folder. */
export function mediaFilePath(parts: string[]): string | null {
  if (!parts.length || parts.some((p) => !/^[a-z0-9][a-z0-9.-]*$/i.test(p) || p.includes(".."))) return null;
  const root = path.join(mediaRoot(), "files");
  const full = path.join(root, ...parts);
  return full.startsWith(root + path.sep) ? full : null;
}
