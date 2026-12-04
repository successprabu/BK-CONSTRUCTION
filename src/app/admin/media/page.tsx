import { requireAdmin } from "@/lib/auth";
import { mediaSlots } from "@/lib/media/slots";
import { readMedia } from "@/lib/media/store";
import { AdminBar } from "@/components/admin/AdminBar";
import { MediaManager } from "@/components/admin/MediaManager";

export default async function MediaPage() {
  const session = await requireAdmin();
  const [slots, media] = await Promise.all([Promise.resolve(mediaSlots()), readMedia()]);
  return (
    <>
      <AdminBar user={session.u} active="media" />
      <main className="container-bk py-10">
        <h1 className="display-md">Website images</h1>
        <p className="mt-2 max-w-3xl text-muted">
          Choose a place on the website and upload photos. They appear there straight away (refresh the page to see them). Photos are resized and
          optimised automatically, and location data is removed. JPG, PNG or WebP, up to 15 MB each.
        </p>
        <MediaManager slots={slots} initial={media} />
      </main>
    </>
  );
}
