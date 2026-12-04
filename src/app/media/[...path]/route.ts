import { promises as fs } from "node:fs";
import { mediaFilePath } from "@/lib/media/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Serves images uploaded through /admin/media from the persistent data folder. */
export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const file = mediaFilePath(path ?? []);
  if (!file || !file.endsWith(".webp")) return new Response("Not found", { status: 404 });
  try {
    const data = await fs.readFile(file);
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": "image/webp",
        // file names are unique per upload, so they can be cached forever
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
