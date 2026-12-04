"use client";

import { useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ExternalLink, ImagePlus, Loader2, Search, Trash2, UploadCloud } from "lucide-react";
import type { MediaSlot } from "@/lib/media/slots";
import type { MediaItem } from "@/lib/media/store";

type MediaMap = Record<string, MediaItem[]>;

/** Shrink large photos in the browser before upload (faster on mobile data). Server re-processes anyway. */
async function shrink(file: File): Promise<Blob> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 2400 / Math.max(bmp.width, bmp.height));
    if (scale === 1 && file.size < 3 * 1024 * 1024) return file;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((res) => canvas.toBlob((b) => res(b ?? file), "image/jpeg", 0.9));
  } catch {
    return file;
  }
}

function upload(slot: string, blobs: Blob[], onProgress: (pct: number) => void): Promise<{ items?: MediaItem[]; error?: string }> {
  return new Promise((resolve) => {
    const fd = new FormData();
    fd.append("slot", slot);
    blobs.forEach((b, i) => fd.append("files", b, `photo-${i + 1}.jpg`));
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/admin/media");
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => {
      try {
        const json = JSON.parse(xhr.responseText);
        resolve(xhr.status < 300 ? json : { error: json.error || "Upload failed." });
      } catch {
        resolve({ error: "Upload failed." });
      }
    };
    xhr.onerror = () => resolve({ error: "Network error. Please try again." });
    xhr.send(fd);
  });
}

async function send(method: "PATCH" | "DELETE", body: object): Promise<{ items?: MediaItem[]; error?: string }> {
  const res = await fetch("/api/admin/media", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  return res.json().catch(() => ({ error: "Request failed." }));
}

export function MediaManager({ slots, initial }: { slots: MediaSlot[]; initial: MediaMap }) {
  const [media, setMedia] = useState<MediaMap>(initial);
  const [q, setQ] = useState("");
  const groups = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const map = new Map<string, MediaSlot[]>();
    for (const s of slots) {
      if (needle && !`${s.group} ${s.label}`.toLowerCase().includes(needle)) continue;
      map.set(s.group, [...(map.get(s.group) ?? []), s]);
    }
    return [...map.entries()];
  }, [slots, q]);

  return (
    <div className="mt-8 grid gap-10 lg:grid-cols-[220px_1fr]">
      <nav aria-label="Places" className="hidden lg:block">
        <div className="sticky top-28 space-y-1">
          {[...new Set(slots.map((s) => s.group))].map((g) => (
            <a key={g} href={`#${g.replace(/\W+/g, "-")}`} className="block rounded-md px-3 py-2 text-sm text-muted hover:bg-alt hover:text-fg">
              {g}
            </a>
          ))}
        </div>
      </nav>
      <div>
        <label className="relative block max-w-md">
          <span className="sr-only">Find a place</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" aria-hidden="true" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Find a place, e.g. villa, banner, hero…"
            className="w-full rounded-full border border-line bg-white py-2.5 pl-11 pr-4 text-sm focus:border-brand focus:outline-none"
          />
        </label>
        {groups.map(([group, list]) => (
          <section key={group} id={group.replace(/\W+/g, "-")} className="scroll-mt-28 pt-10">
            <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-accent">{group}</h2>
            <div className="mt-4 space-y-5">
              {list.map((s) => (
                <SlotCard key={s.id} slot={s} items={media[s.id] ?? []} onChange={(items) => setMedia((m) => ({ ...m, [s.id]: items }))} />
              ))}
            </div>
          </section>
        ))}
        {groups.length === 0 && <p className="mt-10 text-muted">No place matches “{q}”.</p>}
      </div>
    </div>
  );
}

function SlotCard({ slot, items, onChange }: { slot: MediaSlot; items: MediaItem[]; onChange: (items: MediaItem[]) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [drag, setDrag] = useState(false);

  async function handleFiles(list: FileList | File[]) {
    const files = [...list].filter((f) => f.type.startsWith("image/"));
    if (!files.length) return setMsg({ ok: false, text: "Please choose image files (JPG, PNG or WebP)." });
    setBusy(true);
    setMsg(null);
    setProgress(0);
    const blobs = await Promise.all((slot.kind === "single" ? files.slice(0, 1) : files).map(shrink));
    const res = await upload(slot.id, blobs, setProgress);
    setBusy(false);
    if (res.items) {
      onChange(res.items);
      setMsg({ ok: true, text: slot.kind === "single" ? "Photo updated on the website." : `${blobs.length} photo(s) added to the website.` });
    } else setMsg({ ok: false, text: res.error ?? "Upload failed." });
    if (input.current) input.current.value = "";
  }

  async function act(method: "PATCH" | "DELETE", body: object, ok: string) {
    const res = await send(method, { slot: slot.id, ...body });
    if (res.items) {
      onChange(res.items);
      setMsg({ ok: true, text: ok });
    } else setMsg({ ok: false, text: res.error ?? "Could not save." });
  }

  const move = (i: number, d: -1 | 1) => {
    const order = items.map((x) => x.id);
    const [x] = order.splice(i, 1);
    order.splice(i + d, 0, x);
    act("PATCH", { order }, "Order saved.");
  };

  const uploaded = items.length > 0;
  return (
    <article
      id={`slot-${slot.id}`}
      className={`scroll-mt-28 rounded-xl border bg-white p-5 transition-colors md:p-6 ${drag ? "border-brand bg-brand/5" : "border-line"}`}
      onDragOver={(e) => {
        e.preventDefault();
        setDrag(true);
      }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDrag(false);
        if (!busy) handleFiles(e.dataTransfer.files);
      }}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-fg">{slot.label}</h3>
          <p className="mt-1 text-sm text-subtle">
            {slot.kind === "single" ? "One photo" : "Gallery — first photo is the cover"}
            {slot.hint ? ` · ${slot.hint}` : ""}
          </p>
        </div>
        <a href={`/en${slot.page === "/" ? "" : slot.page}`} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 text-sm font-bold text-accent hover:underline">
          View on site <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>

      <ul className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
        {(uploaded ? items : slot.defaults.map((src, i) => ({ id: `default-${i}`, src }))).map((it, i) => {
          const isItem = uploaded && "file" in it;
          const src = isItem ? `/media/${(it as MediaItem).file}` : (it as { src: string }).src;
          return (
            <li key={it.id} className="overflow-hidden rounded-lg border border-line bg-alt">
              <div className="relative aspect-[4/3]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" loading="lazy" className={`h-full w-full object-cover ${isItem ? "" : "opacity-60 grayscale"}`} />
                {!isItem && <span className="absolute left-2 top-2 rounded bg-white/90 px-2 py-0.5 text-[0.7rem] font-bold text-subtle">Placeholder</span>}
                {isItem && i === 0 && slot.kind === "gallery" && (
                  <span className="absolute left-2 top-2 rounded bg-brand px-2 py-0.5 text-[0.7rem] font-bold text-white">Cover</span>
                )}
              </div>
              {isItem && (
                <div className="space-y-2 p-2.5">
                  <input
                    defaultValue={(it as MediaItem).alt ?? ""}
                    placeholder="Describe the photo (optional)"
                    aria-label="Photo description"
                    maxLength={200}
                    onBlur={(e) => {
                      const v = e.target.value.trim();
                      if (v !== ((it as MediaItem).alt ?? "")) act("PATCH", { id: it.id, alt: v }, "Description saved.");
                    }}
                    className="w-full rounded border border-line bg-white px-2 py-1.5 text-xs focus:border-brand focus:outline-none"
                  />
                  <div className="flex items-center justify-between">
                    {slot.kind === "gallery" ? (
                      <div className="flex gap-1">
                        <button type="button" aria-label="Move earlier" disabled={i === 0} onClick={() => move(i, -1)} className="rounded border border-line p-1.5 hover:border-brand disabled:opacity-30">
                          <ArrowLeft className="h-3.5 w-3.5" />
                        </button>
                        <button type="button" aria-label="Move later" disabled={i === items.length - 1} onClick={() => move(i, 1)} className="rounded border border-line p-1.5 hover:border-brand disabled:opacity-30">
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <span />
                    )}
                    <button
                      type="button"
                      aria-label="Remove photo"
                      onClick={() => {
                        if (confirm("Remove this photo from the website?")) act("DELETE", { id: it.id }, "Photo removed.");
                      }}
                      className="inline-flex items-center gap-1 rounded border border-line px-2 py-1.5 text-xs text-danger hover:border-danger"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Remove
                    </button>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      <div className="mt-5 flex flex-wrap items-center gap-4">
        <input
          ref={input}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple={slot.kind === "gallery"}
          className="sr-only"
          id={`file-${slot.id}`}
          onChange={(e) => e.target.files && handleFiles(e.target.files)}
        />
        <label
          htmlFor={`file-${slot.id}`}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-md bg-brand px-4 py-2.5 text-sm font-bold text-white ${busy ? "pointer-events-none opacity-60" : ""}`}
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : slot.kind === "single" ? <ImagePlus className="h-4 w-4" /> : <UploadCloud className="h-4 w-4" />}
          {busy ? `Uploading… ${progress}%` : slot.kind === "single" ? (uploaded ? "Replace photo" : "Upload photo") : "Add photos"}
        </label>
        <span className="hidden text-sm text-subtle sm:inline">or drag photos here</span>
        {msg && (
          <p role="status" className={`text-sm ${msg.ok ? "text-emerald-700" : "text-danger"}`}>
            {msg.text}
          </p>
        )}
      </div>
    </article>
  );
}
